// ─────────────────────────────────────────────────────────────────────────────
// ScriptureThreadBanner.tsx — Bíblia Vive
//
// Banner moderno e nobre exibido acima do título do capítulo na página de
// leitura bíblica quando o modelo JEV detecta uma conexão tipológica ou
// profética com o Memorial do leitor.
// Design alinhado ao banner da página inicial (CapituloDeHojeSection):
//   - Cores escuras e profundas (#1c1814 / #151311 / #100f0d)
//   - Arcos concêntricos dourados de background à direita
//   - Tipografia sóbria sem ícones decorativos
// ─────────────────────────────────────────────────────────────────────────────

import React from "react";
import { cn } from "@/lib/utils";
import type { ScriptureThreadResult, ScriptureThreadCategory } from "@/lib/scriptureThread";
import type { MemorialEntry } from "@/lib/noteStore";

interface ScriptureThreadBannerProps {
  result: ScriptureThreadResult | null;
  candidateNote: MemorialEntry | null;
  chapterRef?: string;
  onOpenModal: () => void;
  className?: string;
}

export const CATEGORY_LABELS: Record<ScriptureThreadCategory, { label: string; description: string }> = {
  Cumprimento_Profetico: {
    label: "Cumprimento Profético",
    description: "Continuidade direta ou cumprimento entre as alianças",
  },
  Eco_de_Linguagem: {
    label: "Eco de Linguagem",
    description: "Ressonância temática e léxica entre passagens",
  },
  Contraste_de_Alianca: {
    label: "Contraste de Aliança",
    description: "Distinção reveladora entre a Antiga e a Nova Aliança",
  },
  Resposta_de_Oracao: {
    label: "Resposta de Oração",
    description: "Conexão entre o texto bíblico e uma entrega em oração",
  },
};

export default function ScriptureThreadBanner({
  result,
  candidateNote,
  chapterRef,
  onOpenModal,
  className,
}: ScriptureThreadBannerProps) {
  if (!result) return null;

  const categoryMeta = CATEGORY_LABELS[result.category] || {
    label: "Conexão da Escritura",
    description: "Ressonância com suas memórias de fé",
  };

  return (
    <aside
      aria-label="Fio da Escritura detectado"
      onClick={onOpenModal}
      className={cn(
        "group relative overflow-hidden rounded-xl sm:rounded-2xl border border-border bg-app-surface p-5 sm:p-6 md:p-7 shadow-sm hover:border-border-interactive transition-colors duration-200 mb-6 cursor-pointer select-none",
        className
      )}
    >
      {/* Conteúdo Principal do Banner */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        {/* Coluna Esquerda: Informações da Conexão */}
        <div className="max-w-xl">
          {/* Overline com categoria e selo */}
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <p className="font-mono text-[0.68rem] font-semibold tracking-[0.2em] uppercase text-gold">
              <span>Fio da Escritura</span> &bull; <span>{categoryMeta.label}</span>
            </p>
          </div>

          {/* Título Principal em Marfim */}
          <h2 className="font-serif text-lg sm:text-xl md:text-2xl font-normal leading-snug tracking-tight text-app-text mb-2.5 text-balance">
            {candidateNote?.title ? `"${candidateNote.title}"` : categoryMeta.label}
          </h2>

          {/* Parágrafo de Contexto e Reflexão */}
          <p className="font-sans text-xs sm:text-[0.82rem] text-app-text-secondary leading-relaxed mb-3 font-normal max-w-lg line-clamp-2">
            Seu Memorial guarda uma conexão profunda com este capítulo{chapterRef ? ` (${chapterRef})` : ""}. {categoryMeta.description}.
          </p>

          {/* Barra inferior de tags e ação */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center rounded-full border border-border bg-app-raised px-2.5 py-1 text-[0.7rem] text-app-text-secondary">
              <span className="font-sans font-medium tracking-wide">{chapterRef || "Este capítulo"}</span>
            </div>

            <span className="inline-flex items-center gap-1 text-[0.7rem] text-app-text-secondary group-hover:text-gold font-medium ml-1 transition-colors">
              Revelar reflexão completa &rarr;
            </span>
          </div>
        </div>

        {/* Coluna Direita: Ações CTA */}
        <div className="flex flex-col items-start lg:items-center justify-center shrink-0 pr-0 lg:pr-6 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenModal();
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-colors duration-200 hover:bg-primary-hover active:scale-[0.98] cursor-pointer"
          >
            <span>Revelar o Fio</span>
            <span>&rarr;</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
