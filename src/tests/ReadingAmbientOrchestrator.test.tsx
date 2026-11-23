import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ReadingAmbientOrchestrator from "@/components/ReadingAmbientOrchestrator";
import WorshipCard from "@/components/WorshipCard";
import { _resetWorshipAudioCache } from "@/hooks/useWorshipAudio";
import type { MemorialEntry } from "@/lib/noteStore";
import type { ScriptureThreadResult } from "@/lib/scriptureThread";

const sampleEcho: MemorialEntry = {
  id: "echo-1",
  userId: "user-1",
  type: "reflection",
  title: "O Senhor é meu pastor",
  content: "Descanso em sua provisão.",
  verseRef: "Salmos 23:1",
  bookId: "psa",
  chapter: 23,
  createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
};

const sampleThread: ScriptureThreadResult = {
  category: "Eco_de_Linguagem",
  confidence: 0.92,
  candidateId: "echo-1",
  explanation: "Conexão de cuidado pastoral.",
};

describe("ReadingAmbientOrchestrator & WorshipCard — Áudios dos Salmos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    _resetWorshipAudioCache();
    vi.stubEnv("VITE_R2_AUDIO_URL", "https://audio.bibliavive.com.br");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("renderiza o WorshipCard quando bookId é 'psa' e o áudio HEAD retorna 200 OK (regressão ps vs psa)", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter>
        <ReadingAmbientOrchestrator
          isPlanReading={false}
          bookId="psa"
          isPsalm={true}
          chapterNumber={23}
        />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Louve com o Salmista")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Ouvir louvor" })).toBeInTheDocument();
    });

    // Graças ao cache em memória, apenas 1 chamada HEAD é feita para o mesmo Salmo
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("https://audio.bibliavive.com.br/salmos-23.mp3", {
      method: "HEAD",
    });
  });

  it("não exibe botão ou chip de Louvor quando o HEAD retorna 404 (sem chip morto)", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 404 });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <MemoryRouter>
        <ReadingAmbientOrchestrator
          isPlanReading={true}
          activePlan={{ id: "plan-1", name: "Plano Anual" }}
          planDayNumber={5}
          bookName="Salmos"
          bookId="psa"
          isPsalm={true}
          chapterNumber={150}
        />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    expect(screen.queryByRole("button", { name: /louvor/i })).not.toBeInTheDocument();
    expect(screen.queryByText("Louve com o Salmista")).not.toBeInTheDocument();
  });

  it("mantém o louvor acessível via chip sob demanda quando há Eco do Memorial (P3) ou Fio (P4)", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);

    const { rerender } = render(
      <MemoryRouter>
        <ReadingAmbientOrchestrator
          isPlanReading={false}
          bookId="psa"
          isPsalm={true}
          chapterNumber={23}
          echoEntry={sampleEcho}
          onOpenEchoModal={vi.fn()}
        />
      </MemoryRouter>
    );

    // Eco visível e chip de louvor disponível sem empilhar dois banners abertos de início
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Alternar áudio de louvor deste Salmo" })).toBeInTheDocument();
    });
    expect(screen.queryByText("Louve com o Salmista")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Alternar áudio de louvor deste Salmo" }));
    expect(screen.getByText("Louve com o Salmista")).toBeInTheDocument();

    // Agora testa P4 (Fio da Escritura) — também deve recolher e permitir expandir
    rerender(
      <MemoryRouter>
        <ReadingAmbientOrchestrator
          isPlanReading={false}
          bookId="psa"
          isPsalm={true}
          chapterNumber={24}
          scriptureThreadResult={sampleThread}
          onOpenScriptureThreadModal={vi.fn()}
        />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Alternar áudio de louvor deste Salmo" })).toBeInTheDocument();
    });
    // Ao trocar do Salmo 23 para 24, o painel secundário deve começar recolhido
    expect(screen.queryByText("Louve com o Salmista")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Alternar áudio de louvor deste Salmo" }));
    expect(screen.getByText("Louve com o Salmista")).toBeInTheDocument();
  });

  it("pausa o áudio em execução quando o WorshipCard é desmontado (previne vazamento de reprodução)", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal("fetch", fetchMock);

    const pauseMock = vi.fn();
    const playMock = vi.fn().mockResolvedValue(undefined);
    const AudioMock = vi.fn().mockImplementation(() => ({
      play: playMock,
      pause: pauseMock,
      volume: 0.8,
      loop: false,
      currentTime: 0,
      duration: 120,
    }));
    vi.stubGlobal("Audio", AudioMock);

    const { unmount } = render(<WorshipCard bookId="psa" chapter={23} />);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Ouvir louvor" })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: "Ouvir louvor" }));
    await waitFor(() => {
      expect(playMock).toHaveBeenCalledTimes(1);
    });

    unmount();
    expect(pauseMock).toHaveBeenCalledTimes(1);
  });
});
