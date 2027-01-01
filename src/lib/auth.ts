// ─────────────────────────────────────────────────────────────────────────────
// auth.ts — Bíblia Viva · Sprint 7
// Helpers de autenticação Supabase (email/senha)
// ─────────────────────────────────────────────────────────────────────────────

import type { User } from '@supabase/supabase-js';
import { supabase } from './supabase';

export const AUTH_STORAGE_KEY = 'bv-auth-token';

export interface StoredSession {
    access_token: string;
    refresh_token?: string;
    expires_at?: number;
    user: User;
    isExpired: boolean;
}

export function readStoredSession(): StoredSession | null {
    if (typeof window === 'undefined') return null;

    try {
        const localData = window.localStorage.getItem(AUTH_STORAGE_KEY);
        if (!localData) return null;

        const parsed = JSON.parse(localData);
        // Supabase v2 format: { currentSession: { access_token, expires_at, user, ... } }
        // or flat { access_token, refresh_token, expires_at, user }
        const session = parsed?.currentSession ?? parsed;
        const accessToken = session?.access_token;
        const user = session?.user;

        if (typeof accessToken !== 'string' || !accessToken || !user || typeof user !== 'object') {
            return null;
        }

        const rawExpiresAt = session?.expires_at ?? parsed?.expiresAt;
        const expiresAt = typeof rawExpiresAt === 'number' ? rawExpiresAt : undefined;
        const isExpired = typeof expiresAt === 'number' ? Date.now() >= expiresAt * 1000 : false;

        return {
            access_token: accessToken,
            refresh_token: typeof session?.refresh_token === 'string' ? session.refresh_token : undefined,
            expires_at: expiresAt,
            user: user as User,
            isExpired,
        };
    } catch (err) {
        console.warn('Silent local session parse error', err);
        return null;
    }
}

export async function signInWithEmail(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.user;
}

export async function signUpWithEmail(email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return data.user;
}

export async function signOut() {
    try {
        // RACE CONDITION SAFETY: Supabase v2 lock bugs can cause signOut() to hang.
        // We use a 3s timeout to ensure we don't block the UI forever.
        await Promise.race([
            supabase.auth.signOut(),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Sign out timeout')), 3000))
        ]);
    } catch (error) {
        console.warn('Sign out had issues (possibly timeout or lock), clearing locally anyway.', error);
    } finally {
        // ALWAYS clear local storage to ensure the user is logged out visually/locally
        if (typeof window !== 'undefined') {
            localStorage.removeItem(AUTH_STORAGE_KEY);
        }
    }
}

export async function getSession() {
    try {
        // FAST FALLBACK: Supabase v2 lock bugs can cause getSession() to hang eternally.
        // Try reading synchronously from localStorage first (storageKey: AUTH_STORAGE_KEY).
        const stored = readStoredSession();
        if (stored && !stored.isExpired) {
            return { access_token: stored.access_token, user: stored.user };
        }

        // If not found or expired, fallback to the official async method with a strict 5s safety net
        const { data } = await Promise.race([
            supabase.auth.getSession(),
            new Promise<any>(resolve => setTimeout(() => resolve({ data: { session: null } }), 5000))
        ]);
        return data?.session;
    } catch {
        return null;
    }
}

export async function signInWithGoogle() {
    const redirectTo = typeof window !== 'undefined' ? window.location.origin : (import.meta.env.VITE_APP_URL || '');
    const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo,
        },
    });
    if (error) throw error;
}

export async function resetPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
}
