import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { BiblicalCommentary } from "@/components/BiblicalCommentary";
import NotebookEditor from "@/components/NotebookEditor";
import NotePopover from "@/components/NotePopover";
import HighlightPicker from "@/components/HighlightPicker";
import type { Commentary } from "@/lib/studyPanel";

vi.mock("@/i18n", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock("@/components/VoiceRecordButton", () => ({
  default: () => <button type="button">Ditar por voz</button>,
}));

vi.mock("@/components/SaveMemorialButton", () => ({
  SaveMemorialButton: ({ idleText }: { idleText: string }) => (
    <button type="button">{idleText}</button>
  ),
}));

const SAMPLE_COMMENTARY: Commentary = {
  author: "João Calvino",
  era: "Reforma",
  work: "Comentário sobre João",
  year: "1553",
  text: "Porque Deus amou o mundo de tal maneira...",
  source_url: null,
};

describe("Acessibilidade de CommentaryCard e NotebookEditor", () => {
  it("renderiza CommentaryCard como botão nativo focável com ring visível e abre o diálogo ao ativar", () => {
    render(<BiblicalCommentary commentaries={[SAMPLE_COMMENTARY]} />);

    const cardButton = screen.getByRole("button", {
      name: /Ler comentário de João Calvino — Comentário sobre João/i,
    });
    expect(cardButton.tagName).toBe("BUTTON");
    expect(cardButton).toHaveAttribute("type", "button");
    expect(cardButton.className).toContain("focus-visible:ring-2");

    fireEvent.click(cardButton);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("aplica indicador de foco visível (focus-visible:ring-2) nos campos do NotebookEditor", () => {
    render(
      <NotebookEditor
        notebook={null}
        contextLabel="João 3 - ACF"
        saveStatus="saved"
        syncError={null}
        onSave={vi.fn()}
        onDelete={vi.fn()}
        onBack={vi.fn()}
      />
    );

    const titleInput = screen.getByLabelText("Título do caderno");
    const contentTextarea = screen.getByLabelText("Conteúdo do caderno");

    expect(titleInput.className).toContain("focus-visible:ring-2");
    expect(contentTextarea.className).toContain("focus-visible:ring-2");
  });

  it("garante alvos de toque >= 44x44px em NotePopover e HighlightPicker", () => {
    render(
      <>
        <NotePopover
          note={{
            id: "n1",
            bookId: "jhn",
            chapter: 3,
            verse: 16,
            content: "Reflexão",
            createdAt: "2026-12-01T10:00:00Z",
            updatedAt: "2026-12-01T10:00:00Z",
          }}
          onEditClick={vi.fn()}
        >
          <span>Versículo 16</span>
        </NotePopover>
        <HighlightPicker activeColor="yellow" onSelect={vi.fn()} onRemove={vi.fn()} />
      </>
    );

    const penBtn = screen.getByRole("button", { name: "Ver ou editar anotação" });
    expect(penBtn.className).toContain("min-h-[44px]");
    expect(penBtn.className).toContain("min-w-[44px]");

    const hlButtons = screen.getAllByRole("button", { name: /Destacar em/i });
    expect(hlButtons).toHaveLength(5);
    for (const btn of hlButtons) {
      expect(btn.className).toContain("min-h-[44px]");
      expect(btn.className).toContain("min-w-[44px]");
    }
  });
});
