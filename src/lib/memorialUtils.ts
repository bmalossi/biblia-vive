// ─────────────────────────────────────────────────────────────────────────────
// memorialUtils.ts — Bíblia Vive · Sprint 27
// Helper para agrupamento temporal e utilitários do Memorial
// ─────────────────────────────────────────────────────────────────────────────

import type { MemorialCategory, MemorialEntry } from "./noteStore";
import { findBookGlobally } from "./books";

export const MEMORIAL_CATEGORY_CONFIG: Record<
    MemorialCategory,
    { label: string; classes: string }
> = {
    reflection: {
        label: "Reflexão",
        classes: "bg-memorial-revelation/10 text-memorial-revelation border-memorial-revelation/30 font-medium",
    },
    prayer: {
        label: "Oração",
        classes: "bg-memorial-prayer/10 text-memorial-prayer border-memorial-prayer/30 font-medium",
    },
    testimony: {
        label: "Testemunho",
        classes: "bg-memorial-testimony/10 text-memorial-testimony border-memorial-testimony/30 font-medium",
    },
    fasting: {
        label: "Propósito",
        classes: "bg-memorial-altar/10 text-memorial-altar border-memorial-altar/30 font-medium",
    },
    inspiration: {
        label: "Inspiração",
        classes: "bg-gold/10 text-gold border-gold/30 font-medium",
    },
};

/**
 * Verifica se o registro do Memorial possui uma referência bíblica válida associada.
 * Retorna false para registros livres (bookId "geral", "none", capítulo <= 0 ou ausente).
 */
export function hasBibleReference(entry?: {
    bookId?: string | null;
    bookName?: string | null;
    chapter?: number | null;
} | null): boolean {
    if (!entry) return false;
    const bId = entry.bookId?.trim().toLowerCase();
    const bName = entry.bookName?.trim().toLowerCase();
    const ch = Number(entry.chapter);
    if (!bId || bId === "geral" || bId === "none") return false;
    if (!bName || bName === "geral" || bName === "none") return false;
    if (!ch || ch <= 0 || isNaN(ch)) return false;
    return true;
}

/**
 * Retorna a referência bíblica formatada (ex: "Salmos 23:1" ou "Salmos 23").
 * Retorna string vazia se não houver referência bíblica válida.
 */
export function formatBibleReference(entry?: {
    bookId?: string | null;
    bookName?: string | null;
    chapter?: number | null;
    verse?: number | null;
} | null): string {
    if (!entry || !hasBibleReference(entry)) return "";
    return `${entry.bookName} ${entry.chapter}${entry.verse ? `:${entry.verse}` : ""}`;
}

export function getBibleLink(entry: Pick<MemorialEntry, "bookId" | "chapter" | "verse" | "version">): string {
    if (!hasBibleReference(entry)) return "";
    const bk = findBookGlobally(entry.bookId);
    const slug = bk ? bk.slug : entry.bookId.toLowerCase();
    const ver = entry.version || "acf";
    return `/${ver}/${slug}/${entry.chapter}${entry.verse ? `#v${entry.verse}` : ""}`;
}

export interface TimeGroup {
    key: string;
    label: string;
    yearHeader?: number;
    entries: MemorialEntry[];
}

/**
 * Agrupa registros do Memorial por proximidade temporal:
 * - Hoje (0 dias)
 * - Ontem (1 dia)
 * - Esta semana (2 a 6 dias atrás — semana corrida de 3-7 dias)
 * - Mês de Ano (7+ dias atrás, ex: "Julho de 2026")
 * Exibe cabeçalho de ano quando a transição anual ocorre.
 */
export function groupEntriesByTime(entries: MemorialEntry[], now: Date = new Date()): TimeGroup[] {
    if (!entries || entries.length === 0) return [];

    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    // Ordena do mais recente para o mais antigo
    const sorted = [...entries].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const groupsMap = new Map<string, { label: string; year: number; entries: MemorialEntry[] }>();

    for (const entry of sorted) {
        const entryDate = new Date(entry.createdAt);
        const entryDayStart = new Date(entryDate.getFullYear(), entryDate.getMonth(), entryDate.getDate());
        const diffMs = todayStart.getTime() - entryDayStart.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        let groupKey: string;
        let groupLabel: string;
        const entryYear = entryDate.getFullYear();

        if (diffDays <= 0) {
            groupKey = 'today';
            groupLabel = 'Hoje';
        } else if (diffDays === 1) {
            groupKey = 'yesterday';
            groupLabel = 'Ontem';
        } else if (diffDays >= 2 && diffDays <= 6) {
            groupKey = 'this_week';
            groupLabel = 'Esta semana';
        } else {
            const monthName = entryDate.toLocaleDateString('pt-BR', { month: 'long' });
            const capitalizedMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1);
            groupKey = `${entryYear}-${String(entryDate.getMonth() + 1).padStart(2, '0')}`;
            groupLabel = `${capitalizedMonth} de ${entryYear}`;
        }

        if (!groupsMap.has(groupKey)) {
            groupsMap.set(groupKey, { label: groupLabel, year: entryYear, entries: [] });
        }
        groupsMap.get(groupKey)!.entries.push(entry);
    }

    const groups: TimeGroup[] = [];
    let lastRenderedYear: number | null = null;

    for (const [key, group] of groupsMap.entries()) {
        let yearHeaderToShow: number | undefined;

        if (key !== 'today' && key !== 'yesterday' && key !== 'this_week') {
            if (lastRenderedYear === null || group.year !== lastRenderedYear) {
                yearHeaderToShow = group.year;
                lastRenderedYear = group.year;
            }
        } else {
            lastRenderedYear = group.year;
        }

        groups.push({
            key,
            label: group.label,
            yearHeader: yearHeaderToShow,
            entries: group.entries,
        });
    }

    return groups;
}
