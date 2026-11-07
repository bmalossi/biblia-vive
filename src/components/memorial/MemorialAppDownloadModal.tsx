// ─────────────────────────────────────────────────────────────────────────────
// MemorialAppDownloadModal.tsx — Bíblia Vive & Memorial
//
// Modal contextual de apresentação e download do Aplicativo Memorial (Android APK / iOS).
// Segue rigorosamente a governança pastoral (Josué 4, 1 Samuel 7:12, Deuteronômio 6:12),
// vocabulário canônico (sem a palavra "altar"), dual-tone nobre e acessibilidade.
// ─────────────────────────────────────────────────────────────────────────────

import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  X,
  Download,
  Smartphone,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Apple,
  ExternalLink,
  BookOpen,
  Sparkles,
} from "lucide-react";

export interface MemorialAppDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  version?: string;
  apkUrl?: string;
  forcedPlatform?: "android" | "ios" | "desktop";
}

export default function MemorialAppDownloadModal({
  isOpen,
  onClose,
  version = "1.0.0",
  apkUrl = "/downloads/memorial.apk",
  forcedPlatform,
}: MemorialAppDownloadModalProps) {
  const [detectedPlatform, setDetectedPlatform] = useState<"android" | "ios" | "desktop">("desktop");
  const [showInstructions, setShowInstructions] = useState(false);
  const modalContainerRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (forcedPlatform) {
      setDetectedPlatform(forcedPlatform);
      return;
    }
    if (typeof navigator === "undefined") return;
    const ua = navigator.userAgent || "";
    if (/iPhone|iPad|iPod/i.test(ua)) {
      setDetectedPlatform("ios");
    } else if (/Android/i.test(ua)) {
      setDetectedPlatform("android");
    } else {
      setDetectedPlatform("desktop");
    }
  }, [forcedPlatform]);

  // Focus trap acessível e bloqueio de scroll
  useEffect(() => {
    if (!isOpen) return;

    previouslyFocusedElementRef.current = document.activeElement as HTMLElement | null;

    // Foco inicial no primeiro elemento interagível do modal
    const timer = setTimeout(() => {
      if (!modalContainerRef.current) return;
      const focusableSelectors =
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
      const focusable = modalContainerRef.current.querySelectorAll<HTMLElement>(focusableSelectors);
      if (focusable.length > 0) {
        focusable[0].focus();
      }
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab") {
        if (!modalContainerRef.current) return;
        const focusableSelectors =
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
        const focusable = Array.from(
          modalContainerRef.current.querySelectorAll<HTMLElement>(focusableSelectors)
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);

        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      if (previouslyFocusedElementRef.current && typeof previouslyFocusedElementRef.current.focus === "function") {
        previouslyFocusedElementRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isIos = detectedPlatform === "ios";
  const isExternalApk = apkUrl.startsWith("http://") || apkUrl.startsWith("https://");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      {/* Backdrop suave */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Caixa do Modal */}
      <div
        ref={modalContainerRef}
        tabIndex={-1}
        className="relative w-full max-w-xl overflow-hidden rounded-2xl md:rounded-3xl border border-border/80 bg-app-surface p-5 sm:p-8 md:p-9 shadow-2xl text-app-text animate-in zoom-in-95 duration-200 z-10 my-auto focus:outline-none"
      >
        {/* Iluminação ambiente dourada difusa de fundo */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-72 rounded-full bg-gold/10 blur-[80px]"
        />

        {/* Botão de Fechar */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar modal"
          className="absolute right-4 top-4 p-2 rounded-full text-app-text-muted hover:text-app-text hover:bg-app-raised transition-colors focus:outline-none focus:ring-2 focus:ring-gold"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Cabeçalho Editorial com Logotipo */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/25 bg-gold/5 shadow-inner">
            <img
              src="/images/memorial-logo.png"
              alt="Memorial Bíblia Vive"
              width={44}
              height={44}
              style={{ width: 44, height: 44 }}
              decoding="async"
              className="h-10 w-10 sm:h-11 sm:w-11 object-contain"
              onError={(e) => {
                // Se a imagem falhar, mostra ícone de fallback elegante
                e.currentTarget.style.display = "none";
              }}
            />
          </div>

          <p className="font-mono text-micro sm:text-xs font-medium uppercase tracking-[0.2em] text-gold">
            MEMORIAL · APLICATIVO MÓVEL
          </p>

          <div className="space-y-1 sm:space-y-1.5 max-w-md">
            <h2
              id="modal-title"
              className="font-serif text-xl sm:text-2xl font-normal tracking-tight text-app-text leading-snug text-balance"
            >
              Antigamente, erguiam-se pedras para não esquecer.
            </h2>
            <p className="font-serif text-sm sm:text-base text-gold leading-relaxed">
              Hoje, você pode guardar cada marco de fé nas mãos.
            </p>
          </div>
        </div>

        {/* Corpo Pastoral da Chamada */}
        <div className="mt-5 space-y-3.5 text-xs sm:text-sm text-app-text-muted leading-relaxed font-sans border-y border-border/60 py-4">
          <p>
            Durante séculos, preservar aquilo que Deus falava e operava era algo raro — gravado em tábuas,
            pergaminhos escassos ou pedras de memória levantadas pelo caminho (<em>Josué 4:7; 1 Samuel 7:12</em>).
            Ainda assim, o povo de Deus sabia: um coração que esquece o que o Senhor já fez enfraquece no dia da provação.
          </p>
          <p>
            Hoje, Deus nos concede o privilégio silencioso de registrar cada oração, lágrima acolhida,
            resposta e testemunho no exato instante em que acontecem — por voz ou por texto, sempre iluminados
            pelas Escrituras. Não deixe que a pressa dos dias apague as marcas da fidelidade de Deus na sua história.
          </p>

          <blockquote className="font-serif italic text-xs text-app-text border-l-2 border-gold/60 pl-3 pt-0.5">
            “Guarda-te, que não te esqueças do Senhor...” — Deuteronômio 6:12
          </blockquote>
        </div>

        {/* Ações de Download / Acesso */}
        <div className="mt-6 space-y-3">
          {isIos ? (
            /* Bloco Específico para Leitores no iOS */
            <div className="rounded-xl border border-border/80 bg-app-raised p-4 space-y-3 text-center">
              <div className="flex items-center justify-center gap-2 text-gold">
                <Apple className="h-5 w-5" />
                <span className="text-sm font-semibold text-app-text">Em breve na App Store (iOS)</span>
              </div>
              <p className="text-xs text-app-text-muted leading-relaxed">
                Estamos finalizando o processo de publicação para dispositivos Apple.
                Enquanto isso, você pode continuar registrando e revisitando todos os seus marcos de fé pelo navegador web no Meu Memorial.
              </p>
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <Link
                  to="/memorial"
                  onClick={onClose}
                  className="btn-puffed w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md bg-primary text-primary-foreground font-semibold text-xs hover:bg-gold/90 transition-colors shadow-xs"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Usar o Meu Memorial Web</span>
                </Link>
                <a
                  href={apkUrl}
                  download={!isExternalApk ? "memorial-biblia-vive.apk" : undefined}
                  target={isExternalApk ? "_blank" : undefined}
                  rel={isExternalApk ? "noopener noreferrer" : undefined}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-md border border-border bg-app-surface text-app-text-muted hover:text-app-text hover:bg-app-raised text-xs transition-colors"
                >
                  <Download className="h-4 w-4" />
                  <span>Baixar APK (Android)</span>
                </a>
              </div>
            </div>
          ) : (
            /* Botão Primário para Android e Desktop */
            <div>
              <a
                href={apkUrl}
                download={!isExternalApk ? "memorial-biblia-vive.apk" : undefined}
                target={isExternalApk ? "_blank" : undefined}
                rel={isExternalApk ? "noopener noreferrer" : undefined}
                className="btn-puffed group w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-md bg-primary text-primary-foreground font-semibold text-sm hover:bg-gold/90 active:scale-[0.99] transition-all cursor-pointer"
              >
                <Download className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
                <span>Baixar Aplicativo para Android</span>
                <span className="rounded-md bg-gold-bg/25 px-2 py-0.5 font-mono text-micro font-normal tracking-wide">
                  APK · v{version}
                </span>
              </a>

              <p className="mt-2 text-center text-xs text-app-text-muted">
                100% gratuito, sem anúncios e com sincronização direta com a sua conta da Bíblia Vive.
              </p>
            </div>
          )}

          {/* Acordeão de Instruções de Instalação no Android */}
          {!isIos && (
            <div className="rounded-xl border border-border/70 bg-app-surface/60 overflow-hidden">
              <button
                type="button"
                id="android-apk-instructions-trigger"
                aria-expanded={showInstructions}
                aria-controls="android-apk-instructions"
                onClick={() => setShowInstructions((prev) => !prev)}
                className="w-full flex items-center justify-between p-3.5 text-left text-xs font-medium text-app-text hover:bg-app-raised transition-colors"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-gold shrink-0" />
                  <span>Como instalar o APK com segurança no seu Android?</span>
                </div>
                {showInstructions ? (
                  <ChevronUp className="h-4 w-4 text-app-text-muted" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-app-text-muted" />
                )}
              </button>

              {showInstructions && (
                <div
                  id="android-apk-instructions"
                  role="region"
                  aria-labelledby="android-apk-instructions-trigger"
                  className="p-4 pt-1 border-t border-border/50 text-xs leading-relaxed text-app-text-muted space-y-2 bg-app-raised/30"
                >
                  <p>
                    <strong className="text-app-text">1. Baixe o arquivo:</strong> Toque no botão acima para transferir o arquivo oficial <code className="text-gold font-mono text-micro">memorial-biblia-vive.apk</code>.
                  </p>
                  <p>
                    <strong className="text-app-text">2. Permita a instalação:</strong> Quando o Android avisar sobre fontes desconhecidas, vá em <em>Configurações</em> e autorize o seu navegador (ex.: Chrome) a instalar este aplicativo oficial.
                  </p>
                  <p>
                    <strong className="text-app-text">3. Conclua o acesso:</strong> Abra o app e entre com seu e-mail e senha da Bíblia Vive para sincronizar seus registros e marcos de fé.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
