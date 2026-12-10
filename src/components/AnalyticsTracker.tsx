// ─────────────────────────────────────────────────────────────────────────────
// AnalyticsTracker.tsx — Bíblia Vive
//
// Rastreador de rota do GA4 (especificação 8A). Montado uma vez em App.tsx,
// dentro do BrowserRouter. Cobre os eventos que dependem só de rota, tempo
// e rolagem, sem tocar nas páginas de leitura e artigo:
//
// - reading_start: capítulo aberto e 5 s na página de leitura.
// - reading_time_60s: 60 s na página de leitura.
// - reading_chapter_complete: 90% de rolagem na página de leitura.
// - article_read: 75% de rolagem ou 60 s em um artigo.
// - search: rota /busca com parâmetro q (cobre SearchPage e SearchBar).
//
// Eventos de clique e de ação (compartilhar, plano, cadastro, Caderno,
// Memorial, Harpa, comentário, versículo do dia) são disparados no ponto
// exato da ação, nos arquivos correspondentes, não aqui.
// ─────────────────────────────────────────────────────────────────────────────

import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { trackEvent, trackEventOnce } from "@/lib/analytics";

const BIBLE_VERSIONS = ["aa", "acf", "arc", "bbe", "kja", "kjv", "nvi", "rvr"];

interface ReadingContext {
    version: string;
    book: string;
    chapter: number;
}

function parseReadingPath(pathname: string): ReadingContext | null {
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length !== 3) return null;
    const [version, book, chapterRaw] = parts;
    if (!BIBLE_VERSIONS.includes(version)) return null;
    const chapter = Number(chapterRaw);
    if (!Number.isInteger(chapter) || chapter < 1) return null;
    return { version, book, chapter };
}

function parseArticlePath(pathname: string): string | null {
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length === 2 && parts[0] === "artigos") return parts[1];
    return null;
}

function scrollDepthPercent(): number {
    const doc = document.documentElement;
    const total = doc.scrollHeight - window.innerHeight;
    if (total <= 0) return 100;
    return Math.min(100, Math.max(0, ((window.scrollY + window.innerHeight) / doc.scrollHeight) * 100));
}

export default function AnalyticsTracker() {
    const location = useLocation();
    const contextRef = useRef<{
        kind: "reading" | "article" | "search" | "other";
        reading?: ReadingContext;
        articleSlug?: string;
        startedAt: number;
    }>({ kind: "other", startedAt: Date.now() });

    useEffect(() => {
        const reading = parseReadingPath(location.pathname);
        const articleSlug = reading ? null : parseArticlePath(location.pathname);
        const params = new URLSearchParams(location.search);
        const startedAt = Date.now();

        if (reading) {
            contextRef.current = { kind: "reading", reading, startedAt };
            const key = `${reading.version}/${reading.book}/${reading.chapter}`;
            const startTimer = window.setTimeout(() => {
                trackEventOnce(`reading_start_${key}`, "reading_start", {
                    book: reading.book,
                    chapter: reading.chapter,
                    version: reading.version,
                });
            }, 5000);
            const sixtyTimer = window.setTimeout(() => {
                trackEventOnce(`reading_time_60s_${key}`, "reading_time_60s", {
                    book: reading.book,
                    chapter: reading.chapter,
                    version: reading.version,
                });
            }, 60000);
            return () => {
                window.clearTimeout(startTimer);
                window.clearTimeout(sixtyTimer);
            };
        }

        if (articleSlug) {
            contextRef.current = { kind: "article", articleSlug, startedAt };
            const sixtyTimer = window.setTimeout(() => {
                trackEventOnce(`article_read_${articleSlug}`, "article_read", {
                    article_slug: articleSlug,
                    reading_time_seconds: 60,
                });
            }, 60000);
            return () => window.clearTimeout(sixtyTimer);
        }

        if (location.pathname === "/busca") {
            const query = (params.get("q") ?? "").trim();
            if (query) {
                contextRef.current = { kind: "search", startedAt };
                trackEventOnce(
                    `search_${query}_${params.get("v") ?? ""}_${params.get("mode") ?? ""}`,
                    "search",
                    { search_term: query }
                );
            } else {
                contextRef.current = { kind: "other", startedAt };
            }
            return;
        }

        contextRef.current = { kind: "other", startedAt };
        return;
    }, [location.pathname, location.search]);

    useEffect(() => {
        const onScroll = () => {
            const ctx = contextRef.current;
            if (ctx.kind === "reading" && ctx.reading) {
                if (scrollDepthPercent() >= 90) {
                    trackEventOnce(
                        `reading_complete_${ctx.reading.version}/${ctx.reading.book}/${ctx.reading.chapter}`,
                        "reading_chapter_complete",
                        {
                            book: ctx.reading.book,
                            chapter: ctx.reading.chapter,
                            version: ctx.reading.version,
                            reading_time_seconds: Math.round((Date.now() - ctx.startedAt) / 1000),
                            scroll_depth: 90,
                        }
                    );
                }
                return;
            }
            if (ctx.kind === "article" && ctx.articleSlug) {
                if (scrollDepthPercent() >= 75) {
                    trackEventOnce(`article_read_${ctx.articleSlug}`, "article_read", {
                        article_slug: ctx.articleSlug,
                        reading_time_seconds: Math.round((Date.now() - ctx.startedAt) / 1000),
                    });
                }
            }
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return null;
}
