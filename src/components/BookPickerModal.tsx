import React, { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Search, BookOpen, Check } from "lucide-react";
import { ALL_BOOKS, OLD_TESTAMENT, NEW_TESTAMENT, Book } from "@/lib/books";
import { cn } from "@/lib/utils";

export interface BookPickerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentBookSlug?: string;
  onSelectBook: (bookSlug: string) => void;
}

type FilterTab = "all" | "ot" | "nt";

/**
 * BookPickerModal
 *
 * Modal responsivo para escolha de livros da Bíblia com:
 * - Campo de busca rápida com filtro normalizado (sem acentos)
 * - Abas para Todos (66), Antigo Testamento (39) e Novo Testamento (27)
 * - Destaque no livro atualmente lido
 * - Adaptável aos temas Dark, Sépia e Light
 */
export const BookPickerModal: React.FC<BookPickerModalProps> = ({
  open,
  onOpenChange,
  currentBookSlug,
  onSelectBook,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");

  const filteredBooks = useMemo(() => {
    let list: Book[] = ALL_BOOKS;
    if (activeTab === "ot") list = OLD_TESTAMENT;
    if (activeTab === "nt") list = NEW_TESTAMENT;

    if (!searchTerm.trim()) return list;

    const term = searchTerm
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

    return list.filter((b) => {
      const nameNorm = b.name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
      const abbrevNorm = b.abbrev
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
      return nameNorm.includes(term) || abbrevNorm.includes(term);
    });
  }, [activeTab, searchTerm]);

  const handleSelect = (slug: string) => {
    onSelectBook(slug);
    onOpenChange(false);
  };

  // Theme styles
  const dialogContentClass = "border-border bg-app-surface text-app-text";
  const searchInputClass = "border-border bg-app-bg text-app-text placeholder:text-app-text-muted";
  const activeTabClass = "bg-primary text-primary-foreground border-primary font-semibold";
  const inactiveTabClass = "bg-app-raised text-app-text-secondary hover:text-app-text border-border";
  const activeBookClass = "bg-app-raised border-border-interactive text-app-text font-semibold shadow-xs";
  const inactiveBookClass = "bg-app-bg hover:bg-app-hover border-border text-app-text hover:border-border-interactive";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("max-w-2xl border sm:rounded-2xl p-6 shadow-2xl transition-colors duration-300", dialogContentClass)}>
        <DialogHeader className="space-y-1">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-gold" />
            <DialogTitle className="text-xl font-serif">
              Livros da Bíblia
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-muted-foreground">
            Selecione um livro do Antigo ou Novo Testamento para iniciar a leitura.
          </DialogDescription>
        </DialogHeader>

        {/* Search & Tabs Filter */}
        <div className="space-y-3 pt-2">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar livro..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={cn("w-full rounded-xl border pl-10 pr-4 py-2.5 text-sm focus:border-gold focus:outline-none transition-colors", searchInputClass)}
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer border",
                activeTab === "all" ? activeTabClass : inactiveTabClass
              )}
            >
              Todos (66)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("ot")}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer border",
                activeTab === "ot" ? activeTabClass : inactiveTabClass
              )}
            >
              Antigo Testamento (39)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("nt")}
              className={cn(
                "rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer border",
                activeTab === "nt" ? activeTabClass : inactiveTabClass
              )}
            >
              Novo Testamento (27)
            </button>
          </div>
        </div>

        {/* Books Grid */}
        <div className="max-h-[380px] overflow-y-auto custom-scrollbar pr-1 pt-2">
          {filteredBooks.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              Nenhum livro encontrado para "{searchTerm}".
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {filteredBooks.map((b) => {
                const isCurrent = b.slug.toLowerCase() === currentBookSlug?.toLowerCase();
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleSelect(b.slug)}
                    className={cn(
                      "flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-xs transition-all cursor-pointer border",
                      isCurrent ? activeBookClass : inactiveBookClass
                    )}
                  >
                    <span className="truncate">{b.name}</span>
                    <span className="text-[0.65rem] text-muted-foreground font-mono ml-1 shrink-0">
                      {b.chapters} cap
                    </span>
                    {isCurrent && <Check className="h-3.5 w-3.5 text-gold shrink-0 ml-1" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BookPickerModal;
