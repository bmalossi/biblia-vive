import { Link } from "react-router-dom";
import { ArrowRight, BookMarked, Check, Award } from "lucide-react";

interface DailyReadingBadgeProps {
  planName: string;
  planId?: string;
  todayDayIndex: number;
  isTodayCompleted: boolean;
  isRefCompleted: boolean;
  totalRefs: number;
  completedRefs: number;
  onMarkComplete: () => void;
  nextChapterName?: string;
  onAdvanceNextReading?: () => void;
  onCompleteDay?: () => void;
}

export default function DailyReadingBadge({
  planName,
  planId,
  todayDayIndex,
  isTodayCompleted,
  isRefCompleted,
  totalRefs,
  completedRefs,
  onMarkComplete,
  nextChapterName,
  onAdvanceNextReading,
  onCompleteDay,
}: DailyReadingBadgeProps) {
  // The whole day is completed -> Verde Botânico (#9BA98A)
  if (isTodayCompleted) {
    return (
      <div className="mx-auto mt-16 mb-12 flex w-full max-w-lg flex-col items-center justify-center animate-in fade-in slide-in-from-bottom-8 duration-500">
        <div className="w-full rounded-2xl border border-success/40 bg-app-surface p-8 text-center shadow-sm transition-colors">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-success/15 border border-success/35 text-success">
            <Award className="h-7 w-7" strokeWidth={1.5} />
          </div>

          <h4 className="font-serif text-2xl font-medium text-app-text mb-2">
            Leitura do dia concluída!
          </h4>

          <p className="font-sans text-sm text-app-text-secondary mb-8 leading-relaxed max-w-[290px] mx-auto">
            Você completou a porção do dia {todayDayIndex} para o plano{" "}
            <span className="text-app-text font-medium">"{planName}"</span>.
          </p>

          <Link
            to={planId ? `/planos?id=${planId}` : "/planos"}
            className="group inline-flex items-center gap-2 rounded-full border border-border-interactive bg-app-raised px-6 py-2.5 font-sans text-sm font-medium text-app-text transition-colors hover:border-gold hover:text-gold"
          >
            <span>Ver meu progresso no plano</span>
            <ArrowRight className="h-4 w-4 text-app-text-muted transition-transform group-hover:translate-x-1 group-hover:text-gold" />
          </Link>
        </div>
      </div>
    );
  }

  // This specific chapter is read, but there are more chapters today
  if (isRefCompleted) {
    return (
      <div className="mx-auto mt-16 mb-12 flex w-full max-w-lg flex-col animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="rounded-2xl border border-success/35 bg-app-surface px-6 py-6 text-center sm:text-left transition-colors hover:border-border-interactive">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-success/15 border border-success/35 text-success">
              <Check className="h-6 w-6" strokeWidth={2} />
            </div>
            <div className="flex-1 space-y-1">
              <h4 className="font-serif text-lg font-medium text-app-text">
                Capítulo lido
              </h4>
              <p className="font-sans text-[0.8rem] tracking-wide text-app-text-secondary">
                {completedRefs} de {totalRefs} concluídos hoje no plano "{planName}".
              </p>
            </div>
            {onAdvanceNextReading && nextChapterName ? (
              <button
                type="button"
                onClick={onAdvanceNextReading}
                className="shrink-0 rounded-full bg-primary px-6 py-2.5 font-sans text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary-hover transition-colors active:scale-95 cursor-pointer"
              >
                Avançar para {nextChapterName} &rarr;
              </button>
            ) : onCompleteDay ? (
              <button
                type="button"
                onClick={onCompleteDay}
                className="shrink-0 rounded-full bg-primary px-6 py-2.5 font-sans text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary-hover transition-colors active:scale-95 cursor-pointer"
              >
                Concluir dia &#10003;
              </button>
            ) : (
              <Link
                to={planId ? `/planos?id=${planId}` : "/planos"}
                className="shrink-0 rounded-full bg-primary px-6 py-2.5 font-sans text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary-hover transition-colors active:scale-95"
              >
                Continuar
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Not read yet
  return (
    <div className="mx-auto mt-16 mb-12 flex w-full max-w-lg flex-col animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row items-center gap-6 rounded-2xl border border-border bg-app-surface px-6 py-7 sm:p-6 sm:pl-7 text-center sm:text-left transition-colors hover:border-border-interactive">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-app-raised border border-border text-app-text-secondary">
          <BookMarked className="h-5 w-5" strokeWidth={1.5} />
        </div>

        <div className="flex-1 space-y-1">
          <p className="font-mono text-[0.65rem] font-medium uppercase tracking-[0.15em] text-gold">
            Plano &bull; Dia {todayDayIndex} &bull; {completedRefs} de {totalRefs}
          </p>
          <h4 className="font-serif text-lg font-medium text-app-text">
            {planName}
          </h4>
          <p className="font-sans text-sm text-app-text-secondary max-w-[260px] mx-auto sm:mx-0">
            Este capítulo faz parte da sua meta diária de leitura.
          </p>
        </div>

        <button
          type="button"
          onClick={onMarkComplete}
          className="rounded-full bg-primary px-6 py-3 font-sans text-sm font-semibold text-primary-foreground transition-colors active:scale-95 sm:px-5 sm:py-2.5 hover:bg-primary-hover mt-2 sm:mt-0 cursor-pointer"
        >
          Marcar como lido
        </button>
      </div>
    </div>
  );
}
