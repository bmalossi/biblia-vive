import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useEditorialChapter } from "@/hooks/useEditorialChapter";
import {
  getEditorialChapterLink,
  getEditorialChapterReferenceText,
} from "@/types/editorialChapter";
import { BookOpen, ArrowRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function CapituloDeHojeSection() {
  const { chapter } = useEditorialChapter();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Dados reais com fallback para os dados da imagem de referência
  const seriesName = chapter?.series_name ? chapter.series_name.toUpperCase() : "ESCUTA";
  const title = chapter?.title || "A Palavra não é um texto distante";
  
  const introFullText =
    chapter?.intro_text ||
    `Você não abre as Escrituras como quem observa uma história que aconteceu apenas com outras pessoas. Aquilo que foi escrito permanece diante de você.

As narrativas bíblicas não são relíquias protegidas por vitrines antigas nem ideias abstratas sobre o passado. Quando Deus fala através das Escrituras, Ele se dirige ao presente, tocando a vida de quem escuta com atenção.

Permanecer diante do texto é permitir que a esperança seja renovada e que a verdade divina encontre morada viva em seu coração hoje.`;

  const paragraphs = introFullText.split("\n\n").filter(Boolean);
  const rawPreview = paragraphs[0] || "";

  // Delimitação estrita a no máximo 2 linhas (~18-20 palavras)
  const previewText = useMemo(() => {
    const clean = rawPreview.replace(/\s+/g, " ").trim();
    const words = clean.split(" ");
    if (words.length <= 20) return clean;
    return words.slice(0, 20).join(" ").replace(/[,.;:—-]+$/, "") + "...";
  }, [rawPreview]);

  const referenceText = chapter ? getEditorialChapterReferenceText(chapter) : "Romanos 15.4";
  const targetLink = chapter ? getEditorialChapterLink(chapter) : "/nvi/romanos/15";

  return (
    <section aria-label="Capítulo de Hoje" className="w-full">
      {/* Card Clicável com diferenciação tonal limpa */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsModalOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsModalOpen(true);
          }
        }}
        aria-label={`Ler reflexão completa: ${title}`}
        className="group relative overflow-hidden rounded-xl sm:rounded-2xl md:rounded-3xl border border-border bg-app-surface p-5 sm:p-6 md:p-7 lg:p-8 shadow-sm cursor-pointer hover:border-border-interactive transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring select-none"
      >
        {/* Conteúdo Principal do Banner */}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Coluna Esquerda: Informações do Capítulo */}
          <div className="max-w-xl">
            {/* Overline editorial discreto */}
            <div className="flex items-center gap-2 mb-2">
              <p className="font-mono text-[0.68rem] font-semibold tracking-[0.2em] uppercase text-gold">
                CAPÍTULO DE HOJE &bull; {seriesName}
              </p>
            </div>

            {/* Título Principal em Marfim */}
            <h2 className="font-serif text-lg sm:text-xl md:text-2xl lg:text-[1.75rem] font-normal leading-snug tracking-tight text-app-text mb-2.5 text-balance">
              {title}
            </h2>

            {/* Parágrafo de Introdução / Reflexão com indicador delimitado a 2 linhas */}
            <p className="font-sans text-xs sm:text-[0.82rem] text-app-text-secondary leading-relaxed mb-3 font-normal max-w-lg line-clamp-2">
              {previewText}
            </p>

            {/* Barra inferior de tags e ação de abrir */}
            <div className="flex items-center gap-2.5 flex-wrap">
              {/* Tag / Pílula da Referência Bíblica */}
              <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-app-raised px-2.5 py-1 text-[0.7rem] text-app-text-secondary">
                <BookOpen className="h-3 w-3 text-app-text-muted" />
                <span className="font-sans font-medium tracking-wide">{referenceText}</span>
              </div>

              {/* Botão de chamada para o texto completo */}
              <span className="inline-flex items-center gap-1 text-[0.7rem] text-app-text-secondary group-hover:text-gold font-medium ml-1 transition-colors">
                Ler reflexão completa &rarr;
              </span>
            </div>
          </div>

          {/* Coluna Centro-Direita: Ações CTA */}
          <div className="flex flex-col items-start lg:items-center justify-center shrink-0 pr-0 lg:pr-10">
            <Link
              to={targetLink}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex min-h-[44px] sm:min-h-0 items-center justify-center gap-2 rounded-full bg-primary px-6 py-2.5 sm:px-5 sm:py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-colors duration-200 hover:bg-primary-hover active:scale-[0.98]"
            >
              <span>Ler capítulo</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>

            <Link
              to="/jornadas"
              onClick={(e) => e.stopPropagation()}
              className="group/jornada inline-flex min-h-[36px] sm:min-h-0 items-center gap-1 mt-2 text-[0.7rem] font-medium text-app-text-muted hover:text-app-text transition-colors py-1 sm:py-0"
            >
              <span>Ver toda a jornada</span>
              <ArrowRight className="h-3 w-3 transition-transform group-hover/jornada:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Modal Popup com o Texto Completo da Reflexão */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-xl sm:max-w-2xl border-border bg-app-surface text-app-text p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden max-h-[88vh] flex flex-col">
          <DialogHeader className="space-y-2 text-left border-b border-border pb-4 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[0.68rem] font-semibold tracking-[0.2em] uppercase text-gold">
                CAPÍTULO DE HOJE &bull; {seriesName}
              </span>
            </div>

            <DialogTitle className="font-serif text-xl sm:text-2xl md:text-[1.65rem] font-normal text-app-text leading-snug">
              {title}
            </DialogTitle>

            <DialogDescription className="sr-only">
              Texto completo da reflexão do capítulo de hoje sobre {referenceText}
            </DialogDescription>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-app-raised px-3 py-1 text-[0.72rem] text-app-text-secondary w-fit mt-1">
              <BookOpen className="h-3.5 w-3.5 text-app-text-muted" />
              <span className="font-sans font-medium tracking-wide">{referenceText}</span>
            </div>
          </DialogHeader>

          {/* Conteúdo com os Parágrafos Completos da Reflexão */}
          <div className="my-5 overflow-y-auto pr-2 space-y-4 font-serif text-sm sm:text-base text-app-text leading-relaxed custom-scrollbar flex-1">
            {paragraphs.map((para, index) => (
              <p key={index} className="text-balance font-light leading-relaxed">
                {para}
              </p>
            ))}
          </div>

          {/* Rodapé com CTA para Leitura Bíblica e Fechar */}
          <div className="pt-4 border-t border-border flex flex-col-reverse sm:flex-row items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-border-interactive text-app-text-secondary hover:text-app-text hover:bg-app-hover text-xs font-medium transition-colors cursor-pointer"
            >
              Fechar
            </button>

            <Link
              to={targetLink}
              onClick={() => setIsModalOpen(false)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary-hover transition-colors cursor-pointer"
            >
              <span>Ler capítulo na Bíblia ({referenceText})</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}

