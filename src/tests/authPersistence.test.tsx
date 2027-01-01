import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, act, waitFor } from "@testing-library/react";
import { AuthProvider, useAuthContext } from "@/contexts/AuthContext";
import { AUTH_STORAGE_KEY, readStoredSession, signInWithGoogle } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

type AuthCallback = (event: string, session: any) => void;

const { mockUnsubscribe, mockGetSession, mockGetUser, mockSignInWithOAuth, getAuthCallback, setAuthCallback } =
  vi.hoisted(() => {
    let cb: AuthCallback | null = null;
    return {
      mockUnsubscribe: vi.fn(),
      mockGetSession: vi.fn(),
      mockGetUser: vi.fn(),
      mockSignInWithOAuth: vi.fn(),
      getAuthCallback: () => cb,
      setAuthCallback: (next: AuthCallback | null) => {
        cb = next;
      },
    };
  });

vi.mock("@/lib/supabase", () => ({
  supabase: {
    auth: {
      onAuthStateChange: vi.fn((callback: AuthCallback) => {
        setAuthCallback(callback);
        return { data: { subscription: { unsubscribe: mockUnsubscribe } } };
      }),
      getSession: mockGetSession,
      getUser: mockGetUser,
      signInWithOAuth: mockSignInWithOAuth,
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn().mockResolvedValue({ error: null }),
    },
  },
}));

vi.mock("@/lib/notesHighlights", () => ({
  migrateLocalToSupabase: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/lib/readingPlanSync", () => ({
  migrateLocalPlanToSupabase: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@sentry/react", () => ({
  setUser: vi.fn(),
}));

const sampleUser = {
  id: "user-123",
  email: "leitor@bibliavive.com.br",
  app_metadata: {},
  user_metadata: { full_name: "Leitor Teste" },
  aud: "authenticated",
  created_at: "2026-01-01T00:00:00Z",
};

function TestConsumer() {
  const { user, loading, isAuthenticated } = useAuthContext();
  return (
    <div>
      <span data-testid="loading">{String(loading)}</span>
      <span data-testid="authenticated">{String(isAuthenticated)}</span>
      <span data-testid="user-id">{user?.id ?? "null"}</span>
    </div>
  );
}

describe("readStoredSession", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("reads flat Supabase v2 session object from localStorage", () => {
    const expiresAt = Math.floor(Date.now() / 1000) + 3600;
    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        access_token: "token-flat",
        refresh_token: "refresh-flat",
        expires_at: expiresAt,
        user: sampleUser,
      }),
    );

    const result = readStoredSession();
    expect(result).not.toBeNull();
    expect(result?.access_token).toBe("token-flat");
    expect(result?.refresh_token).toBe("refresh-flat");
    expect(result?.user.id).toBe(sampleUser.id);
    expect(result?.isExpired).toBe(false);
  });

  it("reads nested currentSession object from localStorage", () => {
    const expiresAt = Math.floor(Date.now() / 1000) + 3600;
    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        currentSession: {
          access_token: "token-nested",
          refresh_token: "refresh-nested",
          expires_at: expiresAt,
          user: sampleUser,
        },
      }),
    );

    const result = readStoredSession();
    expect(result).not.toBeNull();
    expect(result?.access_token).toBe("token-nested");
    expect(result?.user.email).toBe(sampleUser.email);
    expect(result?.isExpired).toBe(false);
  });

  it("marks expired token as isExpired=true while still returning user", () => {
    const pastExpiresAt = Math.floor(Date.now() / 1000) - 600;
    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        access_token: "token-expired",
        expires_at: pastExpiresAt,
        user: sampleUser,
      }),
    );

    const result = readStoredSession();
    expect(result).not.toBeNull();
    expect(result?.isExpired).toBe(true);
    expect(result?.user.id).toBe(sampleUser.id);
  });

  it("returns null for missing key or malformed JSON", () => {
    expect(readStoredSession()).toBeNull();

    localStorage.setItem(AUTH_STORAGE_KEY, "{not-valid-json");
    expect(readStoredSession()).toBeNull();

    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ access_token: "only-token" }));
    expect(readStoredSession()).toBeNull();
  });
});

describe("AuthProvider session persistence across page reopen", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    setAuthCallback(null);
    mockGetSession.mockResolvedValue({ data: { session: null }, error: null });
    mockGetUser.mockResolvedValue({ data: { user: null }, error: null });
    mockSignInWithOAuth.mockResolvedValue({ error: null });
  });

  it("hydrates user immediately on mount from localStorage before onAuthStateChange fires", () => {
    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        access_token: "token-valid",
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: sampleUser,
      }),
    );

    const { unmount } = render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );

    expect(screen.getByTestId("user-id").textContent).toBe("user-123");
    expect(screen.getByTestId("authenticated").textContent).toBe("true");
    expect(screen.getByTestId("loading").textContent).toBe("false");

    // Simulate closing and reopening the page
    unmount();

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );

    expect(screen.getByTestId("user-id").textContent).toBe("user-123");
    expect(screen.getByTestId("authenticated").textContent).toBe("true");
  });

  it("preserves user if INITIAL_SESSION fires with null while bv-auth-token is still in localStorage", async () => {
    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        access_token: "token-valid",
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: sampleUser,
      }),
    );

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );

    await act(async () => {
      getAuthCallback()?.("INITIAL_SESSION", null);
    });

    expect(screen.getByTestId("user-id").textContent).toBe("user-123");
    expect(screen.getByTestId("authenticated").textContent).toBe("true");
  });

  it("clears user when SIGNED_OUT fires or when INITIAL_SESSION fires null with empty localStorage", async () => {
    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        access_token: "token-valid",
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        user: sampleUser,
      }),
    );

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );

    expect(screen.getByTestId("user-id").textContent).toBe("user-123");

    await act(async () => {
      getAuthCallback()?.("SIGNED_OUT", null);
    });

    expect(screen.getByTestId("user-id").textContent).toBe("null");
    expect(screen.getByTestId("authenticated").textContent).toBe("false");

    // Re-hydrate with user then clear storage and fire INITIAL_SESSION(null)
    await act(async () => {
      getAuthCallback()?.("SIGNED_IN", { user: sampleUser });
    });
    expect(screen.getByTestId("user-id").textContent).toBe("user-123");

    localStorage.clear();
    await act(async () => {
      getAuthCallback()?.("INITIAL_SESSION", null);
    });

    expect(screen.getByTestId("user-id").textContent).toBe("null");
    expect(screen.getByTestId("authenticated").textContent).toBe("false");
  });

  it("recovers user via supabase.auth.getSession() when onAuthStateChange never emits INITIAL_SESSION", async () => {
    mockGetSession.mockResolvedValue({
      data: {
        session: {
          access_token: "recovered-token",
          user: sampleUser,
        },
      },
      error: null,
    });

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId("user-id").textContent).toBe("user-123");
      expect(screen.getByTestId("authenticated").textContent).toBe("true");
      expect(screen.getByTestId("loading").textContent).toBe("false");
    });
  });

  it("signInWithGoogle passes window.location.origin as options.redirectTo", async () => {
    await signInWithGoogle();

    expect(supabase.auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });
  });
});
