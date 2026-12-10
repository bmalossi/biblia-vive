// ─────────────────────────────────────────────────────────────────────────────
// analytics.ts — Bíblia Vive
//
// Central de eventos personalizados do GA4 (especificação 8A do relatório
// SEO/AEO/GEO de 09/12/2026). Todos os eventos passam por aqui, para que
// nenhum ponto do app envie PII ou texto livre ao Google Analytics.
//
// Regras (não flexibilizar sem revisão):
// - Só os 20 nomes abaixo são enviados. Nome desconhecido é descartado.
// - Só os parâmetros listados para cada evento são enviados. Qualquer outro
//   parâmetro é descartado.
// - Nunca enviar: texto de nota, oração, testemunho, áudio, transcrição,
//   e-mail, nome, identificador pessoal ou texto de versículo. Os valores
//   são sempre controlados (slugs, códigos, números ou enums).
// - O gtag é carregado em index.html (G-RNJ3P0061E) após o evento 'load' e
//   a função gtag() vive dentro do onload, sem estar em window.gtag. Por
//   isso este módulo envia pelo window.dataLayer, que o gtag.js processa
//   quando carrega, inclusive eventos enfileirados antes do carregamento.
//   Se window.gtag existir, ela é usada; senão, o evento vai para o
//   dataLayer no formato ['event', nome, params], que o gtag.js entende.
// - Nenhuma conversão é marcada aqui. Marcar conversão no GA4 é decisão
//   separada, após QA em DebugView.
// ─────────────────────────────────────────────────────────────────────────────

export const GA4_MEASUREMENT_ID = "G-RNJ3P0061E";

export type Ga4EventName =
    | "reading_start"
    | "reading_chapter_complete"
    | "reading_time_60s"
    | "plan_start"
    | "plan_day_complete"
    | "plan_complete"
    | "sign_up"
    | "login"
    | "notebook_note_create"
    | "notebook_note_edit"
    | "memorial_create"
    | "memorial_voice_record"
    | "harpa_play"
    | "harpa_play_complete"
    | "article_read"
    | "article_share"
    | "verse_share"
    | "verse_of_day_view"
    | "search"
    | "comment_view";

// Parâmetros permitidos por evento, conforme a especificação 8A. Os
// parâmetros que não existem no código atual (por exemplo note_type no
// Caderno por capítulo e article_category no Artigo) são omitidos no
// ponto de disparo e documentados no PR, em vez de inventados.
const ALLOWED_PARAMS: Record<Ga4EventName, string[]> = {
    reading_start: ["book", "chapter", "version", "source", "medium"],
    reading_chapter_complete: ["book", "chapter", "version", "reading_time_seconds", "scroll_depth"],
    reading_time_60s: ["book", "chapter", "version"],
    plan_start: ["plan_id", "plan_duration_days", "plan_name_slug"],
    plan_day_complete: ["plan_id", "day_number", "book", "chapter"],
    plan_complete: ["plan_id", "plan_duration_days", "total_days_completed"],
    sign_up: ["method"],
    login: ["method"],
    notebook_note_create: ["book", "chapter", "version", "note_type"],
    notebook_note_edit: ["book", "chapter", "version"],
    memorial_create: ["memorial_category"],
    memorial_voice_record: ["memorial_category", "recording_duration_seconds"],
    harpa_play: ["hymn_number", "hymn_title_slug", "play_source"],
    harpa_play_complete: ["hymn_number", "listen_duration_seconds"],
    article_read: ["article_slug", "article_category", "reading_time_seconds"],
    article_share: ["article_slug", "share_method"],
    verse_share: ["book", "chapter", "verse", "version", "share_method"],
    verse_of_day_view: ["verse_reference", "action"],
    search: ["search_term"],
    comment_view: ["book", "chapter", "version", "comment_author_slug"],
};

const EMAIL_LIKE = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const MAX_STRING_PARAM_LENGTH = 100;

/** Converte texto em slug controlado (minúsculo, sem acento, sem espaços). */
export function slugify(value: string | null | undefined): string {
    if (!value) return "";
    return value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, MAX_STRING_PARAM_LENGTH);
}

/** Mapeia a categoria interna do Memorial para o valor controlado da 8A. */
export function mapMemorialCategory(
    category: string | null | undefined
): string {
    switch (category) {
        case "reflection":
            return "reflexao";
        case "prayer":
            return "oracao";
        case "testimony":
            return "testemunho";
        case "fasting":
            return "proposito";
        default:
            return "outro";
    }
}

/** Mapeia o nome do autor do comentário para o slug controlado da 8A. */
export function mapCommentAuthor(author: string | null | undefined): string {
    const name = (author ?? "").toLowerCase();
    if (name.includes("henry")) return "matthew_henry";
    if (name.includes("barnes")) return "albert_barnes";
    if (name.includes("gill")) return "john_gill";
    return "outro";
}

/** Mapeia o provedor do Supabase para o método controlado da 8A. */
export function mapAuthMethod(provider: string | null | undefined): string {
    if (provider === "google") return "google";
    if (provider === "email") return "email";
    if (provider === "apple") return "apple";
    return "outro";
}

function sanitizeValue(
    key: string,
    value: unknown
): string | number | undefined {
    if (value === null || value === undefined) return undefined;
    if (typeof value === "number") {
        if (!Number.isFinite(value)) return undefined;
        return Math.round(value);
    }
    if (typeof value === "string") {
        const trimmed = value.trim().replace(/\s+/g, " ").slice(0, MAX_STRING_PARAM_LENGTH);
        if (!trimmed) return undefined;
        // Termo de busca ou qualquer texto com cara de e-mail não é enviado.
        if (EMAIL_LIKE.test(trimmed)) return undefined;
        return trimmed;
    }
    return undefined;
}

/**
 * Envia um evento personalizado ao GA4, sem PII. Nunca lança exceção e
 * nunca bloqueia o fluxo do app: qualquer falha é silenciosa.
 */
export function trackEvent(
    name: Ga4EventName,
    params: Record<string, unknown> = {}
): void {
    try {
        if (typeof window === "undefined") return;
        const allowed = ALLOWED_PARAMS[name];
        if (!allowed) return;

        const clean: Record<string, string | number> = {};
        for (const key of allowed) {
            const value = sanitizeValue(key, params[key]);
            if (value !== undefined) clean[key] = value;
        }

        const w = window as unknown as {
            gtag?: (...args: unknown[]) => void;
            dataLayer?: unknown[];
        };
        if (typeof w.gtag === "function") {
            w.gtag("event", name, clean);
            return;
        }
        w.dataLayer = w.dataLayer || [];
        w.dataLayer.push(["event", name, clean]);
    } catch {
        // Analytics nunca pode quebrar a experiência de leitura.
    }
}

/**
 * Envia um evento no máximo uma vez por chave nesta sessão do navegador.
 * Usado para eventos de visualização e temporizadores, que não podem
 * ser disparados duas vezes pelo mesmo contexto.
 */
export function trackEventOnce(
    key: string,
    name: Ga4EventName,
    params: Record<string, unknown> = {}
): void {
    try {
        if (typeof window === "undefined" || !window.sessionStorage) {
            trackEvent(name, params);
            return;
        }
        const storageKey = `bv_ga4_once_${key}`;
        if (window.sessionStorage.getItem(storageKey)) return;
        window.sessionStorage.setItem(storageKey, "1");
        trackEvent(name, params);
    } catch {
        // Se o sessionStorage falhar, envia mesmo assim, uma vez por chamada.
        trackEvent(name, params);
    }
}
