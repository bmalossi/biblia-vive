import React from "react";
import { BookOpen, ChevronDown, ChevronLeft, ChevronRight, Check } from "lucide-react";
import { BibleVersion, VERSION_CATALOG } from "@/lib/themes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export interface PlanNavInfo {
  planName: string;
  day: number;
  step: number;
  totalSteps: number;
  nextChapterName?: string;
  isLastStep: boolean;
  onAdvanceNextReading?: () => void;
  onCompleteDayAndFinish?: () => void;
}

export interface ReadingBottomNavProps {
  currentVersion: BibleVersion;
  onVersionChange: (version: BibleVersion) => void;
  prevChapterInfo: {
    book: { name: string; slug: string };
    chapter: number;
  } | null;
  nextChapterInfo: {
    book: { name: string; slug: string };
    chapter: number;
  } | null;
  onNavigate: (chapter: number, bookSlug?: string) => void;
  onFinish?: () => void;
  className?: string;
  onOpenVersionModal?: () => void;
  planNavInfo?: PlanNavInfo | null;
}

/**
 * ReadingBottomNav
 *
 * Barra inferior de navegação no rodapé da coluna de leitura bíblica.
 * Adaptativo para os modos Dark, Sépia e Light.
 */
export const ReadingBottomNav: React.FC<ReadingBottomNavProps> = ({
  currentVersion,
  onVersionChange,
  prevChapterInfo,
  nextChapterInfo,
  onNavigate,
  onFinish,
  className,
  onOpenVersionModal,
  planNavInfo,
}) => {
  const borderNavClass = "border-border";
  const versionPillClass = "border-border bg-app-surface hover:bg-app-hover text-app-text hover:border-border-interactive";
  const prevBtnClass = "border-border bg-app-surface hover:bg-app-hover text-app-text hover:border-border-interactive";
  const disabledPrevBtnClass = "border-border/50 bg-app-surface/40 text-app-text-muted";
  const nextBtnClass = "bg-primary hover:bg-primary-hover text-primary-foreground font-semibold btn-puffed";
  const dropdownClass = "border-border bg-app-surface text-app-text";

  return (
    <nav
      aria-label="Navegação de capítulos e versão"
      className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 pb-4 w-full border-t mt-10 transition-colors duration-300",
        borderNavClass,
        className
      )}
    >
      {/* Version Selector Pill */}
      {onOpenVersionModal ? (
        <button
          type="button"
          onClick={onOpenVersionModal}
          className={cn(
            "group flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-sm",
            versionPillClass
          )}
          aria-label={`Versão bíblica atual: ${currentVersion.toUpperCase()}. Clique para alterar.`}
        >
          <BookOpen className="h-3.5 w-3.5 text-gold group-hover:scale-110 transition-transform" />
          <span>{currentVersion.toUpperCase()}</span>
          <ChevronDown className="h-3 w-3 text-muted-foreground group-hover:text-gold transition-colors" />
        </button>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "group flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer shadow-sm",
                versionPillClass
              )}
              aria-label={`Versão bíblica atual: ${currentVersion.toUpperCase()}. Clique para alterar.`}
            >
              <BookOpen className="h-3.5 w-3.5 text-gold group-hover:scale-110 transition-transform" />
              <span>{currentVersion.toUpperCase()}</span>
              <ChevronDown className="h-3 w-3 text-muted-foreground group-hover:text-gold transition-colors" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className={cn("w-64 max-h-80 overflow-y-auto custom-scrollbar rounded-xl border p-1 shadow-2xl", dropdownClass)}
          >
            {VERSION_CATALOG.map((v) => {
              const isSelected = v.id === currentVersion;
              return (
                <DropdownMenuItem
                  key={v.id}
                  onClick={() => onVersionChange(v.id)}
                  className={cn(
                    "flex items-center justify-between px-3 py-2 text-xs rounded-lg cursor-pointer transition-colors",
                    isSelected
                      ? "bg-gold/15 text-gold font-semibold"
                      : "text-app-text hover:bg-app-raised"
                  )}
                >
                  <div className="flex flex-col">
                    <span className="font-bold tracking-wider">{v.id.toUpperCase()}</span>
                    <span className="text-xs text-muted-foreground font-normal">{v.name}</span>
                  </div>
                  {isSelected && <Check className="h-4 w-4 text-gold shrink-0 ml-2" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      {/* Navigation Buttons Pill */}
      <div className="flex items-center gap-2.5 sm:gap-3 w-full sm:w-auto justify-end">
        {prevChapterInfo ? (
          <button
            type="button"
            onClick={() => onNavigate(prevChapterInfo.chapter, prevChapterInfo.book.slug)}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer",
              prevBtnClass
            )}
            aria-label={`Ir para capítulo anterior: ${prevChapterInfo.book.name} ${prevChapterInfo.chapter}`}
          >
            <ChevronLeft className="h-4 w-4 text-muted-foreground" />
            <span>Capítulo anterior</span>
          </button>
        ) : (
          <button
            type="button"
            disabled
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-medium cursor-not-allowed opacity-50",
              disabledPrevBtnClass
            )}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Capítulo anterior</span>
          </button>
        )}

        {planNavInfo ? (
          !planNavInfo.isLastStep ? (
            <button
              type="button"
              onClick={planNavInfo.onAdvanceNextReading}
              className={cn(
                "flex items-center gap-2 rounded-full px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer shadow-md hover:scale-[1.02] active:scale-[0.98]",
                nextBtnClass
              )}
              aria-label={`Avançar para a próxima leitura do plano: ${planNavInfo.nextChapterName}`}
            >
              <span>Avançar para {planNavInfo.nextChapterName ?? "próxima leitura"}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={planNavInfo.onCompleteDayAndFinish}
              className={cn(
                "flex items-center gap-2 rounded-full px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer shadow-md hover:scale-[1.02] active:scale-[0.98]",
                nextBtnClass
              )}
              aria-label="Concluir leituras de hoje"
            >
              <span>Concluir leituras de hoje</span>
              <Check className="h-4 w-4" />
            </button>
          )
        ) : nextChapterInfo ? (
          <button
            type="button"
            onClick={() => onNavigate(nextChapterInfo.chapter, nextChapterInfo.book.slug)}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-5 sm:px-6 py-2.5 text-xs sm:text-sm transition-all duration-200 cursor-pointer",
              nextBtnClass
            )}
            aria-label={`Ir para próximo capítulo: ${nextChapterInfo.book.name} ${nextChapterInfo.chapter}`}
          >
            <span>Próximo capítulo</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onFinish}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-5 sm:px-6 py-2.5 text-xs sm:text-sm transition-all duration-200 cursor-pointer",
              nextBtnClass
            )}
            aria-label="Concluir leitura"
          >
            <span>Concluir Leitura</span>
            <Check className="h-4 w-4" />
          </button>
        )}
      </div>
    </nav>
  );
};

export default ReadingBottomNav;
