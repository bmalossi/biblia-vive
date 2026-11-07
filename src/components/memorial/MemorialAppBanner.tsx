// ─────────────────────────────────────────────────────────────────────────────
// MemorialAppBanner.tsx — Bíblia Vive & Memorial
//
// Componente pastoral de anúncio do Aplicativo Memorial.
// Segue rigorosamente o padrão editorial contemplativo do DESIGN.md (O Santuário Editorial):
// superfícies tonais limpas em repouso (sem brilhos/blobs/sombras excessivas),
// tipografia na rampa oficial, logotipo institucional das pedras memoriais e botão .btn-puffed.
// ─────────────────────────────────────────────────────────────────────────────

import React from "react";
import { Download, ArrowRight } from "lucide-react";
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
          "rounded-xl border border-border/80 bg-app-surface p-5 space-y-3.5 text-app-text transition-colors hover:border-gold/40",
          className
        )}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-gold/25 bg-gold/5 shrink-0">
            <img
              src="/images/memorial-logo.png"
              alt="Memorial"
              width={28}
              height={28}
              style={{ width: 28, height: 28 }}
              decoding="async"
              className="h-7 w-7 object-contain"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
          <div className="space-y-0.5">
            <span className="font-mono text-micro uppercase tracking-wider text-gold font-medium">
              APLICATIVO MÓVEL
            </span>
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
          className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-border bg-app-surface hover:bg-app-raised hover:border-gold/40 hover:text-gold py-2 px-3 text-xs font-medium text-app-text transition-all active:scale-[0.98] cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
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
        "rounded-xl border border-border/80 bg-app-surface p-4 sm:p-6 md:p-8 text-app-text my-8 transition-colors hover:border-gold/30",
        className
      )}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
        <div className="flex items-start gap-3.5 sm:gap-5 max-w-xl">
          {/* Logotipo oficial das pedras memoriais */}
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-xl border border-gold/25 bg-gold/5 shrink-0 mt-0.5">
            <img
              src="/images/memorial-logo.png"
              alt="Logotipo Memorial"
              width={36}
              height={36}
              style={{ width: 36, height: 36 }}
              decoding="async"
              className="h-8 w-8 sm:h-9 sm:w-9 object-contain"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>

          <div className="space-y-2.5 sm:space-y-3">
            <span className="font-mono text-micro uppercase tracking-[0.2em] text-gold font-medium">
              NOVO · APLICATIVO MEMORIAL
            </span>

            <div className="space-y-1">
              <h3 className="font-serif text-xl sm:text-2xl font-normal tracking-tight text-app-text leading-snug text-balance">
                Antigamente, erguiam-se pedras para não esquecer.
              </h3>
              <p className="font-serif text-sm sm:text-base text-gold font-normal leading-relaxed">
                Hoje, você pode guardar cada marco de fé nas mãos.
              </p>
            </div>

            <p className="font-sans text-xs sm:text-sm text-app-text-muted leading-relaxed">
              Preserve suas orações, aprendizados e respostas no momento exato em que acontecem.
              Disponível para Android com sincronização imediata com sua conta da Bíblia Vive.
            </p>

            <p className="font-serif italic text-xs text-app-text-muted pt-0.5">
              “Guarda-te, que não te esqueças do Senhor...” — Deuteronômio 6:12
            </p>
          </div>
        </div>

        <div className="shrink-0 flex flex-col items-stretch sm:items-start md:items-end gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={onOpenDownloadModal}
            className="btn-puffed inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 sm:px-5 py-3 text-xs sm:text-sm font-semibold text-primary-foreground hover:bg-gold/90 transition-all active:scale-[0.98] cursor-pointer w-full sm:w-auto text-center"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>Conhecer e Baixar o App</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </button>
          <span className="text-xs text-app-text-muted text-center md:text-right">
            Gratuito · Android &amp; Web
          </span>
        </div>
      </div>
    </section>
  );
}
