import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import GoldenAmbientMist from "@/components/GoldenAmbientMist";
import ReadingChapterGridCard from "@/components/ReadingChapterGridCard";
import BookPickerModal from "@/components/BookPickerModal";
import VersionPickerModal from "@/components/VersionPickerModal";
import ReadingBottomNav from "@/components/ReadingBottomNav";
import { COLUMN_WIDTH_MAP } from "@/hooks/useReadingPreferences";

import { setTheme } from "@/lib/themes";

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe("ReadingPage Redesign Components", () => {
  describe("GoldenAmbientMist", () => {
    it("renderiza o plano de fundo editorial limpo sem orbs desfocados (anti-AI-slop)", () => {
      const { container } = render(<GoldenAmbientMist />);
      const mistContainer = container.querySelector('[aria-hidden="true"]');
      expect(mistContainer).toBeInTheDocument();
      expect(mistContainer).toHaveClass("pointer-events-none");
      expect(mistContainer).toHaveClass("bg-app-bg");
      expect(mistContainer?.querySelectorAll("div").length).toBe(0);
    });
  });

  describe("ReadingChapterGridCard", () => {
    it("renderiza cabeçalho, total de capítulos e destaca o capítulo ativo com tokens semânticos", () => {
      setTheme("dark");
      const onSelect = vi.fn();
      render(
        <ReadingChapterGridCard
          totalChapters={50}
          currentChapter={1}
          onSelectChapter={onSelect}
        />
      );

      expect(screen.getByText("Capítulos")).toBeInTheDocument();
      expect(screen.getAllByText("50").length).toBeGreaterThanOrEqual(1);

      const activeBtn = screen.getByRole("button", { name: "Capítulo 1" });
      expect(activeBtn).toHaveAttribute("aria-current", "page");
      expect(activeBtn).toHaveClass("bg-primary", "text-primary-foreground");

      const ch2Btn = screen.getByRole("button", { name: "Capítulo 2" });
      expect(ch2Btn).not.toHaveAttribute("aria-current", "page");

      fireEvent.click(ch2Btn);
      expect(onSelect).toHaveBeenCalledWith(2);
    });

    it("mantém o destaque semântico consistente no modo light", () => {
      setTheme("light");
      const { unmount } = render(
        <ReadingChapterGridCard totalChapters={10} currentChapter={1} onSelectChapter={vi.fn()} />
      );
      expect(screen.getByRole("button", { name: "Capítulo 1" })).toHaveClass("bg-primary", "text-primary-foreground");
      unmount();
    });

    it("destaca capítulos lidos com marcador de fita e borda editorial", () => {
      render(
        <ReadingChapterGridCard
          totalChapters={10}
          currentChapter={1}
          onSelectChapter={vi.fn()}
          visitedChapters={[2, 3]}
        />
      );

      const ch2Btn = screen.getByRole("button", { name: /Capítulo 2/i });
      expect(ch2Btn.className).toMatch(/border-foreground\/50/);
      expect(ch2Btn.querySelector('[data-testid="ribbon-bookmark"]')).toBeInTheDocument();

      const ch4Btn = screen.getByRole("button", { name: "Capítulo 4" });
      expect(ch4Btn.className).not.toMatch(/border-foreground\/50/);
      expect(ch4Btn.querySelector('[data-testid="ribbon-bookmark"]')).toBeNull();
    });
  });

  describe("BookPickerModal", () => {
    it("renderiza lista de livros, abas e permite selecionar livro", () => {
      const onSelectBook = vi.fn();
      const onOpenChange = vi.fn();

      render(
        <BookPickerModal
          open={true}
          onOpenChange={onOpenChange}
          currentBookSlug="genesis"
          onSelectBook={onSelectBook}
        />
      );

      expect(screen.getByText("Livros da Bíblia")).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/buscar livro/i)).toBeInTheDocument();

      const genesisBtn = screen.getByRole("button", { name: /Gênesis/i });
      expect(genesisBtn).toBeInTheDocument();
      fireEvent.click(genesisBtn);
      expect(onSelectBook).toHaveBeenCalledWith("gn");
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  describe("VersionPickerModal", () => {
    it("renderiza catálogo de versões bíblicas e permite trocar versão", () => {
      const onSelectVersion = vi.fn();
      const onOpenChange = vi.fn();

      render(
        <VersionPickerModal
          open={true}
          onOpenChange={onOpenChange}
          currentVersion="kja"
          onSelectVersion={onSelectVersion}
        />
      );

      expect(screen.getByText("Versões da Bíblia")).toBeInTheDocument();
      expect(screen.getByText("King James Atualizada")).toBeInTheDocument();

      const nviBtn = screen.getByRole("button", { name: /Nova Versão Internacional/i });
      expect(nviBtn).toBeInTheDocument();
      fireEvent.click(nviBtn);
      expect(onSelectVersion).toHaveBeenCalledWith("nvi");
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  describe("ReadingBottomNav", () => {
    it("renderiza a pílula de versão e navegação anterior/próximo", () => {
      const onNavigate = vi.fn();
      const onVersionChange = vi.fn();

      renderWithRouter(
        <ReadingBottomNav
          currentVersion="kja"
          onVersionChange={onVersionChange}
          prevChapterInfo={{ book: { name: "Gênesis", slug: "genesis" }, chapter: 1 }}
          nextChapterInfo={{ book: { name: "Gênesis", slug: "genesis" }, chapter: 3 }}
          onNavigate={onNavigate}
        />
      );

      expect(screen.getByText("KJA")).toBeInTheDocument();

      const prevBtn = screen.getByRole("button", { name: /capítulo anterior/i });
      fireEvent.click(prevBtn);
      expect(onNavigate).toHaveBeenCalledWith(1, "genesis");

      const nextBtn = screen.getByRole("button", { name: /próximo capítulo/i });
      fireEvent.click(nextBtn);
      expect(onNavigate).toHaveBeenCalledWith(3, "genesis");
    });

    it("desabilita botão de anterior se não houver capítulo anterior", () => {
      const onNavigate = vi.fn();
      const onVersionChange = vi.fn();

      renderWithRouter(
        <ReadingBottomNav
          currentVersion="kja"
          onVersionChange={onVersionChange}
          prevChapterInfo={null}
          nextChapterInfo={{ book: { name: "Gênesis", slug: "genesis" }, chapter: 2 }}
          onNavigate={onNavigate}
        />
      );

      const prevBtn = screen.getByRole("button", { name: /capítulo anterior/i });
      expect(prevBtn).toBeDisabled();
    });

    it("exibe botão de concluir leitura no último capítulo", () => {
      const onFinish = vi.fn();
      renderWithRouter(
        <ReadingBottomNav
          currentVersion="kja"
          onVersionChange={vi.fn()}
          prevChapterInfo={{ book: { name: "Apocalipse", slug: "apocalipse" }, chapter: 21 }}
          nextChapterInfo={null}
          onNavigate={vi.fn()}
          onFinish={onFinish}
        />
      );

      const finishBtn = screen.getByRole("button", { name: /concluir leitura/i });
      expect(finishBtn).toBeInTheDocument();
      fireEvent.click(finishBtn);
      expect(onFinish).toHaveBeenCalledTimes(1);
    });
  });

  describe("Column Width Preferences", () => {
    it("mapeia as larguras de coluna estreita, normal e larga corretamente", () => {
      expect(COLUMN_WIDTH_MAP.normal).toBe("680px");
      expect(COLUMN_WIDTH_MAP.narrow).toBe("520px");
      expect(COLUMN_WIDTH_MAP.wide).toBe("860px");
    });
  });
});
