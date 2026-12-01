import React, { useEffect, useRef } from "react";
import { LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ReadingChapterGridCardProps {
  totalChapters: number;
  currentChapter: number;
  onSelectChapter: (chapter: number) => void;
  className?: string;
  headerSlot?: React.ReactNode;
  visitedChapters?: number[] | Record<number, any>;
}

/**
 * ReadingChapterGridCard
 *
 * Card flutuante lateral de seleção de capítulos da Bíblia.
 * Estética editorial pura em Graphite + Stone nos modos White e Dark:
 * - Superfície tonal com borda de 1px
 * - Grade de 4 colunas com círculos numerados
 * - Capítulo ativo destacado por inversão tonal de alto contraste
 */
export const ReadingChapterGridCard: React.FC<ReadingChapterGridCardProps> = ({
  totalChapters,
  currentChapter,
  onSelectChapter,
  className,
  headerSlot,
  visitedChapters,
}) => {
  const activeChapterRef = useRef<HTMLButtonElement | null>(null);

  // Faz auto-scroll suave para manter o capítulo ativo visível ao carregar
  useEffect(() => {
    if (activeChapterRef.current && typeof activeChapterRef.current.scrollIntoView === "function") {
      activeChapterRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest",
      });
    }
  }, [currentChapter]);

  const chapters = Array.from({ length: totalChapters }, (_, i) => i + 1);

  const cardContainerClass = "border-border bg-app-surface/95 shadow-sm text-app-text";
  const headerBorderClass = "border-border";
  const titleClass = "text-app-text";
  const badgeClass = "bg-app-raised text-app-text-muted border-border";
  const iconContainerClass = "bg-app-raised text-app-text-muted";
  const activeBtnClass = "bg-primary text-primary-foreground font-bold border-primary";
  const inactiveBtnClass = "bg-app-bg text-app-text hover:bg-app-raised border-border";
  const activeDotClass = "bg-primary-foreground";

  return (
    <div
      className={cn(
        "flex flex-col rounded-2xl border p-5 w-full transition-colors duration-200",
        cardContainerClass,
        className
      )}
    >
      {/* Top Header */}
      <div className={cn("flex items-center justify-between pb-3.5 mb-2 border-b", headerBorderClass)}>
        <div className="flex items-center gap-2">
          <span className={cn("text-sm font-semibold tracking-wide", titleClass)}>
            Capítulos
          </span>
          <span className={cn("text-micro px-2 py-0.5 rounded-full font-mono border", badgeClass)}>
            {totalChapters}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {headerSlot}
          <div className={cn("p-1.5 rounded-lg", iconContainerClass)}>
            <LayoutGrid className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* 4-column Circle Buttons Grid */}
      <div className="max-h-[460px] overflow-y-auto custom-scrollbar pr-1.5 py-1">
        <div className="grid grid-cols-4 gap-2.5 justify-items-center">
          {chapters.map((ch) => {
            const isActive = ch === currentChapter;
            const isVisited = Array.isArray(visitedChapters)
              ? visitedChapters.includes(ch)
              : !!visitedChapters?.[ch];
            return (
              <button
                key={ch}
                ref={isActive ? activeChapterRef : null}
                type="button"
                onClick={() => onSelectChapter(ch)}
                aria-current={isActive ? "page" : undefined}
                aria-label={`Capítulo ${ch}${isVisited ? " (lido)" : ""}`}
                className={cn(
                  "relative w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring border select-none group",
                  isActive
                    ? `${activeBtnClass} scale-105`
                    : isVisited
                      ? "border-foreground/50 bg-app-raised text-app-text font-medium hover:border-foreground"
                      : inactiveBtnClass
                )}
              >
                {/* Marcador de Fita Editorial */}
                {isVisited && !isActive && (
                  <span
                    data-testid="ribbon-bookmark"
                    className="absolute top-0.5 left-1/2 -translate-x-1/2 w-3 h-[2px] rounded-full bg-foreground transition-transform group-hover:h-[3px]"
                    aria-hidden="true"
                  />
                )}
                <span>{ch}</span>
                {isActive && (
                  <span
                    className={cn("absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full shadow-sm", activeDotClass)}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ReadingChapterGridCard;
