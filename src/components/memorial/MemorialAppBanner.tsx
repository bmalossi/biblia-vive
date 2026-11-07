// ─────────────────────────────────────────────────────────────────────────────
// MemorialAppBanner.tsx — Bíblia Vive & Memorial
//
// Componente de banner pastoral inline que convida o Leitor a conhecer e baixar
// o App móvel Memorial. Suporta as variantes 'home' (amplo e solene) e 'sidebar' (compacto).
// ─────────────────────────────────────────────────────────────────────────────

import React from "react";
import { Download, Sparkles, Smartphone, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface MemorialAppBannerProps {
  variant?: "home" | "sidebar";
  onOpenDownloadModal: () => void;
  enabled?: boolean;
  className?: string;
}

export default function MemorialAppBanner({
  variant = "home",
  onOpenDownloadModal,
  enabled = true,
  className,
}: MemorialAppBannerProps) {
  if (!enabled) return null;

  if (variant === "sidebar") {
    return (
      <div
        className={cn(
          "rounded-2xl border border-border/80 bg-app-surface p-5 space-y-3.5 shadow-lg relative overflow-hidden transition-all duration-200 hover:border-gold/40",
          className
        )}
      >
        {/* Acabamento dourado difuso no canto superior */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-28 w-28 rounded-full bg-gold/10 blur-[40px]"
        />

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gold/10 border border-gold/25 flex items-center justify-center text-gold shrink-0">
            <Smartphone className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[9px] uppercase tracking-wider text-gold font-medium">
                APLICATIVO MÓVEL
              </span>
            </div>
            <h4 className="font-serif text-sm font-medium text-app-text leading-snug">
              App Memorial
            </h4>
          </div>
        </div>

        <p className="font-sans text-xs text-app-text-muted leading-relaxed">
          Guarde seus marcos de fé no celular com gravação por voz e reflexões ancoradas nas Escrituras.
        </p>

        <button
          type="button"
          onClick={onOpenDownloadModal}
          className="w-full inline-flex items-center justify-center gap-2 py-2 px-3.5 rounded-xl bg-gold/15 hover:bg-gold/25 text-gold border border-gold/30 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Baixar App</span>
        </button>
      </div>
    );
  }

  // variant === "home"
  return (
    <section
      aria-label="Convite para o Aplicativo Memorial"
      className={cn(
        "relative overflow-hidden rounded-2xl md:rounded-3xl border border-gold/30 bg-gradient-to-br from-app-surface via-app-surface to-gold/[0.04] p-6 sm:p-8 md:p-9 shadow-xl text-app-text my-8 transition-all duration-300",
        className
      )}
    >
      {/* Brilhos e iluminação de fundo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full bg-gold/10 blur-[80px]"
      />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-xl space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-gold/30 bg-gold/10 text-gold">
              <Smartphone className="h-4 w-4" />
            </div>
            <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.22em] text-gold font-medium">
              NOVO · APLICATIVO MEMORIAL
            </span>
          </div>

          <h3 className="font-serif text-xl sm:text-2xl md:text-[1.65rem] font-normal tracking-tight text-app-text leading-snug">
            Antigamente, erguiam-se pedras para não esquecer.
            <span className="block text-gold">
              Hoje, você pode guardar cada marco de fé nas mãos.
            </span>
          </h3>

          <p className="font-sans text-xs sm:text-sm text-app-text-muted leading-relaxed">
            Preserve suas orações, aprendizados e respostas no momento exato em que acontecem.
            Disponível para Android (download direto de APK) com sincronização imediata com sua conta da Bíblia Vive.
          </p>

          <p className="font-serif italic text-xs text-app-text-muted">
            “Guarda-te, que não te esqueças do Senhor...” — Deuteronômio 6:12
          </p>
        </div>

        <div className="shrink-0 flex flex-col items-start md:items-end gap-2">
          <button
            type="button"
            onClick={onOpenDownloadModal}
            className="group inline-flex items-center justify-center gap-2.5 py-3 px-5 sm:px-6 rounded-xl bg-gold text-black font-semibold text-xs sm:text-sm hover:bg-gold/90 transition-all active:scale-[0.98] shadow-md cursor-pointer whitespace-nowrap"
          >
            <Download className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
            <span>Conhecer e Baixar o App</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
          <span className="text-[11px] text-app-text-muted">Gratuito · Android &amp; Web</span>
        </div>
      </div>
    </section>
  );
}
