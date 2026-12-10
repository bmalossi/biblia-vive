/**
 * scripts/prerender.mjs
 * Bíblia Vive — Static HTML Pre-renderer
 *
 * Gera arquivos HTML estáticos indexáveis para:
 *   • Capítulos de todas as versões da Bíblia (ACF, ARC, NVI, KJV)
 *   • Artigos publicados (com corpo completo, via Supabase)
 *   • Páginas institucionais (Home, Planos, Artigos index)
 *   • Sitemap.xml unificado
 *
 * Requisitos: rodar APÓS `vite build` (precisa de dist/index.html).
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { marked } from 'marked';

dotenv.config();

// ─── Marked config ────────────────────────────────────────────────────────────
marked.setOptions({ breaks: true, gfm: true });

// ─── Paths ────────────────────────────────────────────────────────────────────
const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const DIST_DIR     = path.resolve(PROJECT_ROOT, 'dist');
const BIBLE_BASE   = path.resolve(PROJECT_ROOT, 'public/bible');
const HARPA_DATA_PATH = path.resolve(PROJECT_ROOT, 'src/data/harpa-hymns.json');
const HARPA_BASE      = path.resolve(PROJECT_ROOT, 'public/bible/harpa');

const CANONICAL_ORIGIN = 'https://www.bibliavive.com.br';

// ─── Env ──────────────────────────────────────────────────────────────────────
const SUPABASE_URL        = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const FB_APP_ID           = process.env.VITE_FB_APP_ID || '1035985160869680';

// ─── Bible versions config ────────────────────────────────────────────────────
const VERSION_METADATA = {
  acf: { label: 'ACF', lang: 'pt-BR' },
  arc: { label: 'ARC', lang: 'pt-BR' },
  nvi: { label: 'NVI', lang: 'pt-BR' },
  aa:  { label: 'AA',  lang: 'pt-BR' },
  kja: { label: 'KJA', lang: 'pt-BR' },
  kjv: { label: 'KJV', lang: 'en'    },
  bbe: { label: 'BBE', lang: 'en'    },
  rvr: { label: 'RVR', lang: 'es'    },
};

async function discoverVersions() {
  const versions = [];
  const langDirs = ['pt-br', 'en', 'es'];
  for (const lang of langDirs) {
    const langPath = path.join(BIBLE_BASE, lang);
    try {
      const entries = await fs.readdir(langPath, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory()) {
          const version = entry.name.toLowerCase();
          const meta = VERSION_METADATA[version] || { label: version.toUpperCase(), lang: lang === 'pt-br' ? 'pt-BR' : lang };
          versions.push({
            version,
            localPath: `${lang}/${version}`,
            label: meta.label,
            lang: meta.lang
          });
        }
      }
    } catch (err) {
      // Ignore if dir doesn't exist
    }
  }
  return versions;
}


// ─── localId → routeSlug map ──────────────────────────────────────────────────
// The public/bible folders use "localIds" (e.g. "ps", "ho", "mk"),
// but app routes use canonical slugs from books.json (e.g. "sl", "os", "mc").
// This map is shared by all versions (they use the same folder names).
const LOCAL_ID_TO_ROUTE_SLUG = {
  // Old Testament
  jud:    'jz',   // Juízes
  job:    'jo',   // Jó
  jo:     'joa',  // João  (NT — folder=jo, route=joa)
  act:    'atos', // Atos
  '1kgs': '1rs',
  '2kgs': '2rs',
  '1ch':  '1cr',
  '2ch':  '2cr',
  ps:     'sl',   // Salmos
  prv:    'pv',   // Provérbios
  so:     'ct',   // Cânticos
  ho:     'os',   // Oséias
  hk:     'hc',   // Habacuque
  zp:     'sf',   // Sofonias
  hg:     'ag',   // Ageu
  mi:     'mq',   // Miquéias
  mk:     'mc',   // Marcos
  lk:     'lc',   // Lucas
  eph:    'ef',   // Efésios
  ph:     'fp',   // Filipenses
  jm:     'tg',   // Tiago
  re:     'ap',   // Apocalipse
  ezr:    'ed',   // Esdras
  phm:    'fm',   // Filemom
};

function toRouteSlug(localId) {
  return LOCAL_ID_TO_ROUTE_SLUG[localId] ?? localId;
}

// ─── localId (folder name) → book-contexts.json OSIS key ─────────────────────
// book-contexts.json uses uppercase OSIS IDs (GEN, EXO, PSA…).
// The public/bible folder names use Portuguese abbreviations (gn, ex, ps…).
const FOLDER_TO_CONTEXT_KEY = {
  // Pentateuco
  gn:    'GEN',
  ex:    'EXO',
  lv:    'LEV',
  nm:    'NUM',
  dt:    'DEU',
  // Históricos
  js:    'JOS',
  jud:   'JDG',
  rt:    'RUT',
  '1sm': '1SA',
  '2sm': '2SA',
  '1kgs':'1KI',
  '2kgs':'2KI',
  '1ch': '1CH',
  '2ch': '2CH',
  ezr:   'EZR',
  ne:    'NEH',
  et:    'EST',
  // Poéticos
  job:   'JOB',
  ps:    'PSA',
  prv:   'PRO',
  ec:    'ECC',
  so:    'SNG',
  // Profetas maiores
  is:    'ISA',
  jr:    'JER',
  lm:    'LAM',
  ez:    'EZK',
  dn:    'DAN',
  // Profetas menores
  ho:    'HOS',
  jl:    'JOL',
  am:    'AMO',
  ob:    'OBA',
  jn:    'JON',
  mi:    'MIC',
  na:    'NAM',
  hk:    'HAB',
  zp:    'ZEP',
  hg:    'HAG',
  zc:    'ZEC',
  ml:    'MAL',
  // Evangelhos e Atos
  mt:    'MAT',
  mk:    'MRK',
  lk:    'LUK',
  jo:    'JHN',
  act:   'ACT',
  // Epístolas de Paulo
  rm:    'ROM',
  '1co': '1CO',
  '2co': '2CO',
  gl:    'GAL',
  eph:   'EPH',
  ph:    'PHP',
  cl:    'COL',
  '1ts': '1TH',
  '2ts': '2TH',
  '1tm': '1TI',
  '2tm': '2TI',
  tt:    'TIT',
  phm:   'PHM',
  // Epístolas gerais
  hb:    'HEB',
  jm:    'JAS',
  '1pe': '1PE',
  '2pe': '2PE',
  '1jo': '1JN',
  '2jo': '2JN',
  '3jo': '3JN',
  jd:    'JUD',
  re:    'REV',
};

function toContextKey(folder) {
  return FOLDER_TO_CONTEXT_KEY[folder] ?? folder.toUpperCase();
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
async function readJson(filePath) {
  const content = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(content);
}

function stripHtml(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildOgImageTags(imageUrl = `${CANONICAL_ORIGIN}/og-default.png`, alt = 'Bíblia Vive — Leia, Estude e Compartilhe a Bíblia') {
  return `<meta property="og:image" content="${imageUrl}" />\n` +
         `  <meta property="og:image:secure_url" content="${imageUrl}" />\n` +
         `  <meta property="og:image:type" content="image/png" />\n` +
         `  <meta property="og:image:width" content="1200" />\n` +
         `  <meta property="og:image:height" content="630" />\n` +
         `  <meta property="og:image:alt" content="${esc(alt)}" />`;
}

/**
 * Returns all book subdirectory entries for a given version base path.
 */
async function getAvailableBooks(versionBasePath) {
  const fullPath = path.join(BIBLE_BASE, versionBasePath);
  let entries;
  try {
    entries = await fs.readdir(fullPath, { withFileTypes: true });
  } catch {
    console.warn(`[prerender] ⚠ Version path not found: ${fullPath}`);
    return [];
  }

  const books = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const bookJsonPath = path.join(fullPath, entry.name, `${entry.name}.json`);
    try {
      const bookData = await readJson(bookJsonPath);
      books.push({ folder: entry.name, name: bookData.name, chapters: bookData.chapters });
    } catch {
      // skip unreadable books
    }
  }
  return books;
}

/**
 * Replaces <!--PLACEHOLDER--> comments in the HTML template.
 */
function replacePlaceholders(html, metaTags) {
  let result = html;
  for (const [key, value] of Object.entries(metaTags)) {
    // SEO_CONTENT must be injected only once. The template used to carry
    // this placeholder twice (bv-seo-shell inside #root and a noscript
    // fallback), and replaceAll duplicated the whole SEO block, including
    // its H1, in every prerendered page. Keep replace for SEO_CONTENT so a
    // second placeholder can never duplicate the block again.
    if (key === 'SEO_CONTENT') {
      result = result.replace(`<!--${key}-->`, value ?? '');
    } else {
      result = result.replaceAll(`<!--${key}-->`, value ?? '');
    }
  }
  return result;
}

// ─── Supabase ─────────────────────────────────────────────────────────────────
async function fetchPublishedArticles() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    console.warn('[prerender] ⚠ Supabase env vars missing — skipping article prerendering.');
    return [];
  }
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/articles?status=eq.publicado&select=*,author:article_authors(*)`,
      {
        headers: {
          apikey: SUPABASE_SERVICE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        },
      },
    );
    if (!res.ok) throw new Error(`Supabase error: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[prerender] ⚠ Could not fetch articles:', err.message);
    return [];
  }
}

async function fetchPublishedAuthors() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) return [];
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/article_authors?select=*`,
      {
        headers: {
          apikey: SUPABASE_SERVICE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        },
      },
    );
    if (!res.ok) throw new Error(`Supabase error: ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn('[prerender] ⚠ Could not fetch authors:', err.message);
    return [];
  }
}

async function fetchPublishedJornadas() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) return [];
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/editorial_chapters?status=eq.publicado&order=series_order.asc,chapter_number.asc`,
      {
        headers: {
          apikey: SUPABASE_SERVICE_KEY,
          Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
        },
      },
    );
    if (!res.ok) throw new Error(`Supabase error: ${res.status}`);
    const data = await res.json();

    const groupsMap = new Map();
    data.forEach((ch) => {
      const existing = groupsMap.get(ch.series_name) || {
        seriesOrder: ch.series_order ?? 1,
        chapters: [],
      };
      existing.chapters.push(ch);
      groupsMap.set(ch.series_name, existing);
    });

    return Array.from(groupsMap.entries())
      .map(([seriesName, value]) => ({
        seriesName,
        seriesOrder: value.seriesOrder,
        chapters: value.chapters.sort((a, b) => a.chapter_number - b.chapter_number),
      }))
      .sort((a, b) => a.seriesOrder - b.seriesOrder);
  } catch (err) {
    console.warn('[prerender] ⚠ Could not fetch jornadas:', err.message);
    return [];
  }
}

// ─── Meta tag generators ──────────────────────────────────────────────────────

/**
 * Generates all <head> meta tags + SEO_CONTENT for a Bible *book* index page.
 * The SEO_CONTENT block is fully semantic HTML so crawlers and LLMs can read it
 * without executing JavaScript.
 */
function generateBookMetaTags(bookName, folder, routeSlug, version, versionLabel, bookCtx) {
  const url   = `${CANONICAL_ORIGIN}/${version}/${routeSlug}`;
  const theme = bookCtx?.theme ?? '';
  const desc  = theme
    ? `${bookName}: ${theme.substring(0, 140)}`
    : `Leia o livro de ${bookName} completo na versão ${versionLabel}. Bíblia Vive.`;

  // ── Helper: escape HTML entities ──
  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // ── Context section (only when bookCtx is available) ──
  let contextSection = '';
  if (bookCtx) {
    // Tema Central
    const themeBlock = bookCtx.theme
      ? `<div><h3>Tema Central</h3><p>${esc(bookCtx.theme)}</p></div>`
      : '';

    // Contexto Histórico (summary)
    const summaryBlock = bookCtx.summary
      ? `<div><h3>Contexto Histórico</h3><p>${esc(bookCtx.summary)}</p></div>`
      : '';

    // Metadados em dl
    const metaRows = [
      bookCtx.author         && `<div><dt>Autor</dt><dd>${esc(bookCtx.author)}</dd></div>`,
      bookCtx.period_written && `<div><dt>Período</dt><dd>${esc(bookCtx.period_written)}</dd></div>`,
      bookCtx.period_events  && `<div><dt>Eventos</dt><dd>${esc(bookCtx.period_events)}</dd></div>`,
      bookCtx.genre          && `<div><dt>Gênero</dt><dd>${esc(bookCtx.genre)}</dd></div>`,
      bookCtx.audience       && `<div><dt>Público</dt><dd>${esc(bookCtx.audience)}</dd></div>`,
    ].filter(Boolean).join('');
    const metaBlock = metaRows
      ? `<dl>${metaRows}</dl>`
      : '';

    // Temas-chave
    const keyThemesBlock = bookCtx.key_themes?.length
      ? `<section><h3>Temas-chave</h3><ul>${bookCtx.key_themes.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>`
      : '';

    // Pessoas-chave
    const keyPeopleBlock = bookCtx.key_people?.length
      ? `<section><h3>Pessoas-chave</h3><ul>${bookCtx.key_people.map(p => `<li>${esc(p)}</li>`).join('')}</ul></section>`
      : '';

    // Lugares-chave
    const keyPlacesBlock = bookCtx.key_places?.length
      ? `<section><h3>Lugares-chave</h3><ul>${bookCtx.key_places.map(p => `<li>${esc(p)}</li>`).join('')}</ul></section>`
      : '';

    contextSection =
      `<section aria-label="Contexto de ${esc(bookName)}">` +
      `<h2>Sobre ${esc(bookName)}</h2>` +
      themeBlock +
      summaryBlock +
      metaBlock +
      keyThemesBlock +
      keyPeopleBlock +
      keyPlacesBlock +
      `</section>`;
  }

  // ── Chapter navigation links ──
  const totalChapters = bookCtx?.chapters ?? 0;
  const chapLinks = totalChapters > 0
    ? Array.from({ length: totalChapters }, (_, i) =>
        `<li><a href="/${version}/${routeSlug}/${i + 1}">Capítulo ${i + 1}</a></li>`
      ).join('')
    : '';
  const chapNav = chapLinks
    ? `<nav aria-label="Capítulos de ${esc(bookName)}"><ol>${chapLinks}</ol></nav>`
    : '';

  const seoContent =
    `<main style="font-family:serif;max-width:780px;margin:0 auto;padding:1rem">` +
    `<h1>${esc(bookName)} — ${esc(versionLabel)} — Bíblia Vive</h1>` +
    contextSection +
    chapNav +
    `</main>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: `${bookName} — ${versionLabel}`,
    description: desc,
    url,
    inLanguage: version === 'kjv' ? 'en' : 'pt-BR',
    ...(bookCtx?.author         ? { author: { '@type': 'Person', name: bookCtx.author } } : {}),
    ...(totalChapters > 0       ? { numberOfPages: totalChapters } : {}),
    isPartOf: { '@type': 'WebSite', name: 'Bíblia Vive', url: CANONICAL_ORIGIN },
  };

  return {
    META_TITLE:       `<title>${esc(bookName)} — ${esc(versionLabel)} — Bíblia Vive</title>`,
    META_DESCRIPTION: `<meta name="description" content="${esc(desc)}" />`,
    OG_URL:           `<meta property="og:url" content="${url}" />`,
    OG_TITLE:         `<meta property="og:title" content="${esc(bookName)} — ${esc(versionLabel)} — Bíblia Vive" />`,
    OG_DESCRIPTION:   `<meta property="og:description" content="${esc(desc)}" />`,
    OG_TYPE:          `<meta property="og:type" content="book" />`,
    OG_IMAGE:         buildOgImageTags(`${CANONICAL_ORIGIN}/og-default.png`, `${bookName} — ${versionLabel} — Bíblia Vive`),
    FB_APP_ID:        `<meta property="fb:app_id" content="${FB_APP_ID}" />`,
    TWITTER_CARD:     `<meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(bookName)} — ${esc(versionLabel)} — Bíblia Vive" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${CANONICAL_ORIGIN}/og-default.png" />`,
    CANONICAL_URL:    `<link rel="canonical" href="${url}" />`,
    JSON_LD:          `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
    SEO_CONTENT:      seoContent,
  };
}

/**
 * Generates all <head> meta tags + SEO_CONTENT for a Bible chapter.
 */
/**
 * Generates all <head> meta tags + SEO_CONTENT for a Bible chapter.
 */
function generateChapterMetaTags(bookName, localId, chapterNum, verses, version, versionLabel, bookCtx = null) {
  const routeSlug  = toRouteSlug(localId);
  const url        = `${CANONICAL_ORIGIN}/${version}/${routeSlug}/${chapterNum}`;
  const title      = `${bookName} ${chapterNum} — ${versionLabel} — Bíblia Vive`;
  const descText   = verses.slice(0, 3).join(' ').substring(0, 160);

  const faqAnswerText = bookCtx?.summary
    ? `${bookName} capítulo ${chapterNum} aborda o contexto de ${bookCtx.theme || bookName}. ${bookCtx.summary}`
    : `O capítulo ${chapterNum} de ${bookName} (${versionLabel}) apresenta passagens fundamentais para estudo teológico e reflexão espiritual na plataforma Bíblia Vive.`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: CANONICAL_ORIGIN },
        { '@type': 'ListItem', position: 2, name: bookName, item: `${CANONICAL_ORIGIN}/${version}/${routeSlug}` },
        { '@type': 'ListItem', position: 3, name: `Capítulo ${chapterNum}`, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Chapter',
      '@id': `${url}#chapter`,
      name: title,
      position: chapterNum,
      isPartOf: {
        '@type': 'Book',
        '@id': `${CANONICAL_ORIGIN}/${version}/${routeSlug}#book`,
        name: `${bookName} — ${versionLabel}`,
        url: `${CANONICAL_ORIGIN}/${version}/${routeSlug}`,
        publisher: {
          '@type': 'Organization',
          '@id': `${CANONICAL_ORIGIN}#organization`,
          name: 'Bíblia Vive',
          url: CANONICAL_ORIGIN,
        },
      },
      text: verses.map((v, i) => `${i + 1} ${v}`).join(' '),
      inLanguage: version === 'kjv' ? 'en' : 'pt-BR',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: `Qual o contexto e significado de ${bookName} capítulo ${chapterNum}?`,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faqAnswerText,
          },
        },
      ],
    },
  ];

  // GEO summary capsule (40-80 words) for AI RAG extraction
  // T5: include named entity (book author, historical period) for factual density
  const namedEntity = bookCtx?.author
    ? `Atribuído a ${bookCtx.author}` 
    : bookCtx?.period
    ? `Escrito ca. ${bookCtx.period}`
    : bookCtx?.testament
    ? `Parte do ${bookCtx.testament}`
    : `Tradução ${versionLabel} (Português)`;
  const geoSummaryText = bookCtx?.theme
    ? `${bookName} ${chapterNum} (${versionLabel}): ${bookCtx.theme}${bookCtx.summary ? ' ' + bookCtx.summary.substring(0, 120) : ''}. ${namedEntity}. Versículo de abertura: “${verses[0] || ''}”.`
    : `${bookName} capítulo ${chapterNum} na versão ${versionLabel}. ${namedEntity}. Parte das Escrituras Sagradas na Bíblia Vive — com comentários teológicos, análise léxica grego-hebraica (Dicionário de Strong) e ferramentas de estudo.`;
  const geoSummary = `<section class="geo-summary" style="display:block;font-family:serif;font-size:0.9rem;color:#444;line-height:1.6;margin:0.75rem 0 1.25rem;padding:0.75rem 1rem;border-left:3px solid #d4af37;background:#faf8f2">${geoSummaryText.substring(0, 480)}</section>`;

  // Build the visible SEO block: h1 + geo-summary + context + all verses as <p>
  const contextBlock = bookCtx?.theme
    ? `<section><h2>Contexto do Livro (${bookName})</h2><p>${bookCtx.theme}</p></section>`
    : '';

  const seoContent =
    `<article style="font-family:serif;max-width:780px;margin:0 auto;padding:1rem">` +
    `<h1>${bookName} — Capítulo ${chapterNum} (${versionLabel})</h1>` +
    geoSummary +
    contextBlock +
    `<section><h2>Texto Bíblico</h2>` +
    verses.map((v, i) => `<p><sup>${i + 1}</sup> ${v}</p>`).join('') +
    `</section></article>`;

  return {
    META_TITLE:       `<title>${title}</title>`,
    META_DESCRIPTION: `<meta name="description" content="${descText}" />`,
    OG_URL:           `<meta property="og:url" content="${url}" />`,
    OG_TITLE:         `<meta property="og:title" content="${title}" />`,
    OG_DESCRIPTION:   `<meta property="og:description" content="${descText}" />`,
    OG_TYPE:          `<meta property="og:type" content="website" />`,
    OG_IMAGE:         buildOgImageTags(`${CANONICAL_ORIGIN}/og-default.png`, `${title}`),
    FB_APP_ID:        `<meta property="fb:app_id" content="${FB_APP_ID}" />`,
    TWITTER_CARD:     `<meta name="twitter:card" content="summary_large_image" />\n  <meta name="twitter:title" content="${title}" />\n  <meta name="twitter:description" content="${descText}" />\n  <meta name="twitter:image" content="${CANONICAL_ORIGIN}/og-default.png" />`,
    CANONICAL_URL:    `<link rel="canonical" href="${url}" />`,
    JSON_LD:          `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
    SEO_CONTENT:      seoContent,
  };
}

/**
 * Generates all <head> meta tags + SEO_CONTENT for a published article.
 * Uses `marked` to render the full markdown body into HTML.
 */
function generateArticleMetaTags(article) {
  const title       = article.meta_title || `${article.title} — Bíblia Vive`;
  const rawDesc     = article.meta_description
    || stripHtml(String(article.body || '')).substring(0, 160);
  const description = rawDesc.substring(0, 160);
  const url         = `${CANONICAL_ORIGIN}/artigos/${article.slug}`;
  const coverImage  = article.cover_image_url || `${CANONICAL_ORIGIN}/og-default.png`;

  // Render the full article body from Markdown → HTML
  let bodyHtml = '';
  if (article.body) {
    try {
      bodyHtml = marked.parse(String(article.body));
      // Demote H1 headings from the article body to H2, so the article
      // title stays the only H1 on the page. Body headings such as
      // Indice and FAQ come from Markdown # headings and must not
      // compete with the title.
      bodyHtml = bodyHtml
        .replace(/<h1(\s[^>]*)?>/gi, '<h2$1>')
        .replace(/<\/h1>/gi, '</h2>');
    } catch {
      bodyHtml = `<p>${String(article.body).replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`;
    }
  }

  // Build publication date block
  const pubDateBlock = article.published_at
    ? `<time datetime="${article.published_at}" style="color:#666;font-size:0.875rem;display:block;margin-bottom:1rem">${new Date(article.published_at).toLocaleDateString('pt-BR', { year: 'numeric', month: 'long', day: 'numeric' })}</time>`
    : '';

  // Cover image block
  const coverBlock = article.cover_image_url
    ? `<img src="${article.cover_image_url}" alt="${article.title}" style="width:100%;max-width:780px;height:auto;border-radius:8px;margin-bottom:1.5rem" />`
    : '';

  // Subtitle block
  const subtitleBlock = article.subtitle
    ? `<p style="font-size:1.125rem;color:#555;margin-bottom:1rem"><em>${article.subtitle}</em></p>`
    : '';

  // GEO summary capsule for articles (40-80 words for RAG extraction)
  const geoSummaryText = description.length > 60
    ? description
    : `${article.title}. ${description} — Artigo teológico publicado na Bíblia Vive.`;
  const geoSummary = `<section class="geo-summary" style="display:block;font-family:serif;font-size:0.9rem;color:#444;line-height:1.6;margin:0.75rem 0 1.25rem;padding:0.75rem 1rem;border-left:3px solid #d4af37;background:#faf8f2">${geoSummaryText}</section>`;

  // T6: datePublished/dateUpdated metadata visible in static HTML
  const dateMicrodata = (article.published_at || article.updated_at)
    ? `<div style="display:none" itemscope itemtype="https://schema.org/Article">` +
      (article.published_at ? `<meta itemprop="datePublished" content="${article.published_at}" />` : '') +
      (article.updated_at   ? `<meta itemprop="dateModified"  content="${article.updated_at}" />`  : '') +
      `<meta itemprop="publisher" content="Bíblia Vive" /></div>`
    : '';

  const seoContent =
    `<article style="font-family:serif;max-width:780px;margin:0 auto;padding:1rem">` +
    `<h1>${article.title}</h1>` +
    geoSummary +
    subtitleBlock +
    pubDateBlock +
    dateMicrodata +
    coverBlock +
    bodyHtml +
    `</article>`;

  const authorPerson = article.author
    ? {
        '@type': 'Person',
        '@id': `${CANONICAL_ORIGIN}/autor/${article.author.slug}#person`,
        name: article.author.name,
        url: `${CANONICAL_ORIGIN}/autor/${article.author.slug}`,
        ...(article.author.role ? { jobTitle: article.author.role } : {}),
        ...(article.author.church ? { worksFor: { '@type': 'Organization', name: article.author.church } } : {}),
        // image: priorize avatar_url, fallback para og default para garantir identidade visual completa em IAs multimodais
        image: article.author.avatar_url || `${CANONICAL_ORIGIN}/og/home.png`,
        // T1: sameAs dinâmico - consolida perfil na plataforma e links externos verificados se disponíveis
        sameAs: [
          `${CANONICAL_ORIGIN}/autor/${article.author.slug}`,
          ...(article.author.linkedin_url  ? [article.author.linkedin_url]  : []),
          ...(article.author.orcid_url     ? [article.author.orcid_url]     : []),
          ...(article.author.wikidata_url  ? [article.author.wikidata_url]  : []),
          ...(article.author.twitter_url   ? [article.author.twitter_url]   : []),
          ...(article.author.instagram_url ? [article.author.instagram_url] : []),
        ],
      }
    : {
        '@type': 'Organization',
        '@id': `${CANONICAL_ORIGIN}#organization`,
        name: 'Bíblia Vive',
        url: CANONICAL_ORIGIN,
      };

  const ytId = article.youtube_id || article.youtubeId || (article.video_url?.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/)?.[1]);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: article.title,
    description,
    url,
    image: coverImage,
    author: authorPerson,
    ...(article.published_at ? { datePublished: article.published_at } : {}),
    ...(article.updated_at   ? { dateModified:  article.updated_at   } : {}),
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${CANONICAL_ORIGIN}#website`,
      name: 'Bíblia Vive',
      url: CANONICAL_ORIGIN,
    },
    publisher: {
      '@type': 'Organization',
      '@id': `${CANONICAL_ORIGIN}#organization`,
      name: 'Bíblia Vive',
      url: CANONICAL_ORIGIN,
      logo: { '@type': 'ImageObject', url: `${CANONICAL_ORIGIN}/og/home.png` },
      sameAs: [
        'https://www.instagram.com/biblia.vive/',
        'https://www.facebook.com/bibliavive/'
      ]
    },
    inLanguage: 'pt-BR',
    ...(ytId ? {
      video: {
        '@type': 'VideoObject',
        '@id': `${url}#video`,
        name: article.video_title || article.title,
        description: article.video_description || description,
        thumbnailUrl: article.cover_image_url || `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`,
        contentUrl: `https://www.youtube.com/watch?v=${ytId}`,
        embedUrl: `https://www.youtube.com/embed/${ytId}`,
        uploadDate: article.published_at || article.created_at,
        // T3: mainEntityOfPage vincula o vídeo ao Article, maximizando coerência para AI Overviews
        mainEntityOfPage: {
          '@type': 'Article',
          '@id': `${url}#article`,
        },
      }
    } : {})
  };

  return {
    META_TITLE:       `<title>${title}</title>`,
    META_DESCRIPTION: `<meta name="description" content="${description}" />`,
    OG_URL:           `<meta property="og:url" content="${url}" />`,
    OG_TITLE:         `<meta property="og:title" content="${title}" />`,
    OG_DESCRIPTION:   `<meta property="og:description" content="${description}" />`,
    OG_TYPE:          `<meta property="og:type" content="article" />`,
    OG_IMAGE:         buildOgImageTags(coverImage, title),
    FB_APP_ID:        `<meta property="fb:app_id" content="${FB_APP_ID}" />`,
    TWITTER_CARD:     `<meta name="twitter:card" content="summary_large_image" />\n  <meta name="twitter:title" content="${title}" />\n  <meta name="twitter:description" content="${description}" />\n  <meta name="twitter:image" content="${coverImage}" />`,
    CANONICAL_URL:    `<link rel="canonical" href="${url}" />`,
    JSON_LD:          `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
    SEO_CONTENT:      seoContent,
  };
}

// ─── Static pages ─────────────────────────────────────────────────────────────

function homeMetaTags() {
  const title = 'Bíblia Vive — Leia, Estude e Compartilhe a Bíblia';
  const desc  = 'Leia, estude e compartilhe a Bíblia com comentários, planos de leitura e versículo do dia. Grave reflexões, orações e testemunhos por voz diretamente no seu Memorial espiritual.';
  const url   = `${CANONICAL_ORIGIN}/`;

  const voiceSection =
    `<section id="gravacao-por-voz" aria-labelledby="h2-voz" style="margin:2rem 0;padding:1rem 1.25rem;border-left:4px solid #c9a227;background:#faf8f0;font-family:serif">` +
    `<h2 id="h2-voz" style="font-size:1.3rem;margin:0 0 0.5rem">Gravação por Voz para o Memorial Espiritual</h2>` +
    `<p style="font-size:0.95rem;line-height:1.7;margin:0 0 0.75rem">O Bíblia Vive oferece gravação por voz nativa diretamente na página inicial e no Caderno de Estudos. Fale sua reflexão, oração ou testemunho e o texto é transcrito em tempo real e salvo automaticamente no seu Memorial espiritual, sem sair da tela de leitura.</p>` +
    `<h3 style="font-size:1.05rem;margin:0.75rem 0 0.4rem">Como funciona a gravação por voz no Bíblia Vive?</h3>` +
    `<p style="font-size:0.9rem;line-height:1.65;margin:0 0 0.75rem">Clique em "Gravar por Voz" na página inicial, selecione a categoria (Reflexão, Oração ou Testemunho), fale naturalmente em português, e clique em "Concluir e Guardar". O texto é transcrito em tempo real pela Web Speech API nativa do navegador e salvo no Memorial sem nenhum envio de áudio a servidores externos.</p>` +
    `<h3 style="font-size:1.05rem;margin:0.75rem 0 0.4rem">Grave reflexões enquanto lê a Bíblia</h3>` +
    `<p style="font-size:0.9rem;line-height:1.65;margin:0 0 0.75rem">No Caderno de Estudos de cada capítulo bíblico, o botão "Ditar por voz" permite registrar suas anotações sem interromper a leitura. O texto ditado é adicionado diretamente ao conteúdo do caderno e salvo automaticamente.</p>` +
    `<table style="width:100%;border-collapse:collapse;font-size:0.85rem;margin:0.75rem 0" aria-label="Comparação das funcionalidades de gravação por voz">` +
    `<thead><tr style="background:#f0ebe0"><th style="padding:0.4rem 0.6rem;text-align:left;border:1px solid #d9cba8">Local</th><th style="padding:0.4rem 0.6rem;text-align:left;border:1px solid #d9cba8">Funcionalidade</th><th style="padding:0.4rem 0.6rem;text-align:left;border:1px solid #d9cba8">Destino</th></tr></thead>` +
    `<tbody>` +
    `<tr><td style="padding:0.4rem 0.6rem;border:1px solid #d9cba8">Página Inicial</td><td style="padding:0.4rem 0.6rem;border:1px solid #d9cba8">Gravar por Voz (Reflexão, Oração, Testemunho, Propósito)</td><td style="padding:0.4rem 0.6rem;border:1px solid #d9cba8">Memorial Espiritual</td></tr>` +
    `<tr><td style="padding:0.4rem 0.6rem;border:1px solid #d9cba8">Caderno de Estudos</td><td style="padding:0.4rem 0.6rem;border:1px solid #d9cba8">Ditar por Voz durante leitura do capítulo</td><td style="padding:0.4rem 0.6rem;border:1px solid #d9cba8">Notas do Caderno</td></tr>` +
    `<tr><td style="padding:0.4rem 0.6rem;border:1px solid #d9cba8">Memorial (campos SOAP)</td><td style="padding:0.4rem 0.6rem;border:1px solid #d9cba8">Ditado campo a campo (Observação, Aplicação, Oração)</td><td style="padding:0.4rem 0.6rem;border:1px solid #d9cba8">Campos SOAP do Memorial</td></tr>` +
    `</tbody></table>` +
    `<h3 style="font-size:1.05rem;margin:0.75rem 0 0.4rem">Perguntas Frequentes sobre a Gravação por Voz</h3>` +
    `<dl style="font-size:0.88rem;line-height:1.65">` +
    `<dt style="font-weight:bold;margin-top:0.6rem">O áudio é enviado para algum servidor?</dt>` +
    `<dd style="margin:0.2rem 0 0 1rem">Não. A transcrição é feita inteiramente pelo navegador (Web Speech API nativa do Chrome ou Edge), sem envio de dados de áudio a servidores do Bíblia Vive ou de terceiros.</dd>` +
    `<dt style="font-weight:bold;margin-top:0.6rem">Quais navegadores suportam a gravação por voz?</dt>` +
    `<dd style="margin:0.2rem 0 0 1rem">Google Chrome e Microsoft Edge em computadores e dispositivos Android. O Safari e Firefox têm suporte limitado à Web Speech API.</dd>` +
    `<dt style="font-weight:bold;margin-top:0.6rem">Posso gravar em português do Brasil?</dt>` +
    `<dd style="margin:0.2rem 0 0 1rem">Sim. A gravação é configurada para pt-BR, com suporte a ditado contínuo, pausas naturais e preview em tempo real do texto transcrito.</dd>` +
    `<dt style="font-weight:bold;margin-top:0.6rem">A gravação por voz funciona sem internet?</dt>` +
    `<dd style="margin:0.2rem 0 0 1rem">A Web Speech API requer conexão ativa para processar o reconhecimento de voz. O Bíblia Vive funciona offline para leitura, mas a gravação por voz exige internet.</dd>` +
    `</dl>` +
    `</section>`;

  const seoContent =
    `<main style="font-family:sans-serif;max-width:780px;margin:0 auto;padding:1rem">` +
    `<h1>Bíblia Vive — Leia e Estude a Bíblia Online</h1>` +
    `<p>${desc}</p>` +
    voiceSection +
    `<nav aria-label="Navegação principal"><ul>` +
    `<li><a href="/acf/gn/1">Bíblia ACF — Almeida Corrigida Fiel</a></li>` +
    `<li><a href="/arc/gn/1">Bíblia ARC — Almeida Revista e Corrigida</a></li>` +
    `<li><a href="/nvi/gn/1">Bíblia NVI — Nova Versão Internacional</a></li>` +
    `<li><a href="/kjv/gn/1">Bible KJV — King James Version</a></li>` +
    `<li><a href="/artigos">Artigos Bíblicos</a></li>` +
    `<li><a href="/planos">Planos de Leitura</a></li>` +
    `</ul></nav>` +
    `</main>`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${CANONICAL_ORIGIN}#website`,
      name: 'Bíblia Vive',
      url,
      description: desc,
      inLanguage: 'pt-BR',
      potentialAction: {
        '@type': 'SearchAction',
        target: `${CANONICAL_ORIGIN}/busca?q={search_term_string}`,
        'query-input': 'required name=search_term_string'
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${CANONICAL_ORIGIN}#organization`,
      name: 'Bíblia Vive',
      url: CANONICAL_ORIGIN,
      logo: `${CANONICAL_ORIGIN}/og/home.png`,
      sameAs: [
        'https://www.instagram.com/biblia.vive/',
        'https://www.facebook.com/bibliavive/'
      ]
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      '@id': `${CANONICAL_ORIGIN}#app`,
      name: 'Bíblia Vive',
      url,
      description: 'Aplicativo web progressivo (PWA) para leitura, estudo e compartilhamento da Bíblia em português e inglês. Inclui planos de leitura, memorial espiritual, caderno de estudos, gravação por voz, comentários e destaques.',
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Web, Android, iOS',
      inLanguage: ['pt-BR', 'en', 'es'],
      featureList: [
        'Leitura da Bíblia em 8 versões (ACF, ARC, NVI, AA, KJA, KJV, BBE, RVR)',
        'Gravação por voz para registrar reflexões, orações e testemunhos no Memorial',
        'Ditado por voz no Caderno de Estudos durante a leitura de capítulos',
        'Memorial espiritual com categorias SOAP, Oração, Testemunho e Propósito',
        'Caderno de estudos bíblicos por capítulo',
        'Planos de leitura (30, 90 e 365 dias)',
        'Versículo do dia',
        'Destaques e anotações nos versículos',
        'Compartilhamento de versículos como imagem',
        'Modo offline (PWA)',
        'Comentários bíblicos',
        'Jornadas contemplativas'
      ],
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'BRL',
        availability: 'https://schema.org/InStock'
      },
      publisher: {
        '@id': `${CANONICAL_ORIGIN}#organization`
      }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'O Bíblia Vive tem gravação por voz?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Sim. O Bíblia Vive possui gravação por voz nativa na página inicial (para salvar no Memorial Espiritual) e no Caderno de Estudos de cada capítulo. A transcrição é feita em tempo real pelo navegador (Web Speech API), sem envio de áudio a servidores externos, com suporte ao português do Brasil.'
          }
        },
        {
          '@type': 'Question',
          name: 'Como gravar reflexões por voz na Bíblia Vive?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Na página inicial do Bíblia Vive, clique em "Gravar por Voz", escolha a categoria (Reflexão, Oração, Testemunho ou Propósito), fale naturalmente em português e clique em "Concluir e Guardar". O texto é transcrito em tempo real e salvo automaticamente no Memorial Espiritual.'
          }
        },
        {
          '@type': 'Question',
          name: 'Posso ditar anotações enquanto leio a Bíblia?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Sim. No Caderno de Estudos de cada capítulo bíblico, o botão "Ditar por voz" permite registrar suas anotações sem sair da tela de leitura. O texto ditado é adicionado diretamente ao caderno e salvo automaticamente no Bíblia Vive.'
          }
        }
      ]
    }
  ];

  return {
    META_TITLE:       `<title>${title}</title>`,
    META_DESCRIPTION: `<meta name="description" content="${desc}" />`,
    OG_URL:           `<meta property="og:url" content="${url}" />`,
    OG_TITLE:         `<meta property="og:title" content="${title}" />`,
    OG_DESCRIPTION:   `<meta property="og:description" content="${desc}" />`,
    OG_TYPE:          `<meta property="og:type" content="website" />`,
    OG_IMAGE:         buildOgImageTags(`${CANONICAL_ORIGIN}/og-default.png`, 'Bíblia Vive — Leia, Estude e Compartilhe a Bíblia'),
    FB_APP_ID:        `<meta property="fb:app_id" content="${FB_APP_ID}" />`,
    TWITTER_CARD:     `<meta name="twitter:card" content="summary_large_image" />\n  <meta name="twitter:title" content="${title}" />\n  <meta name="twitter:description" content="${desc}" />\n  <meta name="twitter:image" content="${CANONICAL_ORIGIN}/og-default.png" />`,
    CANONICAL_URL:    `<link rel="canonical" href="${url}" />`,
    JSON_LD:          `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
    SEO_CONTENT:      seoContent,
  };
}

function planosMetaTags() {
  const title = 'Planos de Leitura | Bíblia Vive';
  const desc  = 'Escolha um plano de leitura bíblica e leia a Bíblia em 30, 90 ou 365 dias. Planos diários com histórico de progresso e estatísticas.';
  const url   = `${CANONICAL_ORIGIN}/planos`;
  
  const geoSummary = `<section class="geo-summary" style="display:block;font-family:serif;font-size:0.9rem;color:#444;line-height:1.6;margin:0.75rem 0 1.25rem;padding:0.75rem 1rem;border-left:3px solid #d4af37;background:#faf8f2">Os Planos de Leitura do Bíblia Vive estruturam a leitura bíblica diária em metas realistas (30, 90 ou 365 dias) com acompanhamento de streaks e histórico de progresso, promovendo constância e intimidade com a Palavra de Deus.</section>`;

  const seoContent =
    `<main style="font-family:serif;max-width:780px;margin:0 auto;padding:1rem">` +
    `<h1>Planos de Leitura Bíblica</h1>` +
    geoSummary +
    `<p>${desc}</p>` +
    `<ul>` +
    `<li><strong>Quatro Evangelhos em 30 dias:</strong> Leitura concentrada da vida e ensinamentos de Jesus (Mateus, Marcos, Lucas e João).</li>` +
    `<li><strong>Novo Testamento em 90 dias:</strong> Leitura trimestral de todos os 260 capítulos do Novo Testamento.</li>` +
    `<li><strong>Bíblia inteira em 365 dias:</strong> Leitura anual completa dos 1.189 capítulos do Antigo e Novo Testamento.</li>` +
    `</ul>` +
    `<a href="/">Voltar para a página inicial</a>` +
    `</main>`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Planos de Leitura Bíblica',
      url,
      description: desc,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Quatro Evangelhos em 30 dias', description: 'Mateus, Marcos, Lucas e João em 1 mês' },
        { '@type': 'ListItem', position: 2, name: 'Novo Testamento em 90 dias', description: 'Leitura trimestral dos 260 capítulos do NT' },
        { '@type': 'ListItem', position: 3, name: 'Bíblia inteira em 365 dias', description: 'Leitura anual completa dos 1.189 capítulos' },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: CANONICAL_ORIGIN },
        { '@type': 'ListItem', position: 2, name: 'Planos de Leitura', item: url },
      ],
    },
  ];

  return buildStaticMeta({ title, desc, url, type: 'WebPage', seoContent, customJsonLd: jsonLd });
}

function jornadasMetaTags(seriesGroups = []) {
  const title = 'Sua caminhada — Leituras Contemplativas | Bíblia Vive';
  const desc  = 'Explore a biblioteca de capítulos da sua caminhada de Permanência. Leituras contemplativas organizadas pelas 3 séries de transformação espiritual.';
  const url   = `${CANONICAL_ORIGIN}/jornadas`;

  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const getRefText = (ch) => {
    const base = `${ch.book_name} ${ch.chapter}`;
    if (ch.verse_start && ch.verse_end) return `${base}:${ch.verse_start}-${ch.verse_end}`;
    if (ch.verse_start) return `${base}:${ch.verse_start}`;
    return base;
  };

  const getRefLink = (ch) => {
    const slug = (ch.book_slug || '').toLowerCase();
    const base = `${CANONICAL_ORIGIN}/nvi/${slug}/${ch.chapter}`;
    return ch.verse_start ? `${base}#v${ch.verse_start}` : base;
  };

  let seriesHtml = '';
  if (seriesGroups.length > 0) {
    seriesHtml = seriesGroups.map(group => {
      const chaptersList = group.chapters.map(ch => {
        const refText = esc(getRefText(ch));
        const refLink = getRefLink(ch);
        const introText = esc((ch.intro_text || '').replace(/\n+/g, ' '));
        return (
          `<article style="border:1px solid #e5e5e5;border-radius:12px;padding:1rem;margin-bottom:1rem">` +
          `<p style="font-size:0.75rem;color:#d4af37;text-transform:uppercase;margin:0 0 0.5rem">Capítulo ${ch.chapter_number}</p>` +
          `<h3 style="font-size:1.125rem;margin:0 0 0.5rem">${esc(ch.title)}</h3>` +
          `<p style="font-size:0.875rem;color:#555;margin:0 0 1rem;line-height:1.6">${introText}</p>` +
          `<p style="font-size:0.875rem;margin:0">Leitura de hoje: <a href="${refLink}" style="color:#d4af37;font-weight:bold">${refText}</a></p>` +
          `</article>`
        );
      }).join('');

      return (
        `<section style="margin-bottom:2.5rem">` +
        `<h2 style="font-size:1.35rem;border-bottom:1px solid #e5e5e5;padding-bottom:0.5rem;margin-bottom:1rem">` +
        `Série ${group.seriesOrder} · ${esc(group.seriesName)}` +
        `</h2>` +
        chaptersList +
        `</section>`
      );
    }).join('');
  } else {
    seriesHtml = `<p>Caminhadas contínuas e séries de leituras contemplativas são publicadas diariamente. Acesse a Bíblia Vive para acompanhar a Filosofia da Permanência.</p>`;
  }

  const geoSummary = `<section class="geo-summary" style="display:block;font-family:serif;font-size:0.9rem;color:#444;line-height:1.6;margin:0.75rem 0 1.25rem;padding:0.75rem 1rem;border-left:3px solid #d4af37;background:#faf8f2">Sua Caminhada reúne séries de leituras contemplativas organizadas em mapas de 6 capítulos orientados pelos 3 Movimentos de Transformação Espiritual: Encontro, Crescimento e Transformação. Publicações diárias preparadas para a vivência disciplinada das Escrituras.</section>`;

  const seoContent =
    `<main style="font-family:serif;max-width:780px;margin:0 auto;padding:1rem">` +
    `<h1>Sua caminhada — Leituras Contemplativas</h1>` +
    geoSummary +
    `<p style="font-size:1rem;color:#666;margin-bottom:2rem">` +
    `Caminhadas contínuas para preparar seu coração e conduzi-lo à leitura das Escrituras na Filosofia da Permanência.` +
    `</p>` +
    seriesHtml +
    `</main>`;

  const itemList = seriesGroups.map((group, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: `Série ${group.seriesOrder} — ${group.seriesName}`,
    description: `Série contemplativa com ${group.chapters.length} capítulos bíblicos nos 3 Movimentos de Transformação.`,
  }));

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Sua caminhada — Leituras Contemplativas',
      url,
      description: desc,
      isPartOf: { '@type': 'WebSite', name: 'Bíblia Vive', url: CANONICAL_ORIGIN },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Séries da Caminhada de Permanência',
      url,
      description: 'Séries organizadas pelos 3 Movimentos de Transformação Espiritual: Encontro, Crescimento e Transformação.',
      itemListElement: itemList.length > 0 ? itemList : [
        { '@type': 'ListItem', position: 1, name: 'Movimento 1 — Encontro com a Palavra' },
        { '@type': 'ListItem', position: 2, name: 'Movimento 2 — Crescimento e Discernimento' },
        { '@type': 'ListItem', position: 3, name: 'Movimento 3 — Transformação Prática' },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: CANONICAL_ORIGIN },
        { '@type': 'ListItem', position: 2, name: 'Sua caminhada', item: url },
      ],
    },
  ];

  return buildStaticMeta({ title, desc, url, type: 'WebPage', seoContent, customJsonLd: jsonLd });
}

function artigosIndexMetaTags(articles) {
  const title = 'Artigos Bíblicos | Bíblia Vive';
  const desc  = 'Explore artigos e conteúdo teológico sobre a Palavra de Deus.';
  const url   = `${CANONICAL_ORIGIN}/artigos`;
  const articleLinks = articles.slice(0, 30).map(a =>
    `<li><a href="/artigos/${a.slug}">${a.title}</a></li>`
  ).join('');
  const seoContent =
    `<main style="font-family:sans-serif;max-width:780px;margin:0 auto;padding:1rem">` +
    `<h1>Artigos Bíblicos</h1>` +
    `<p>${desc}</p>` +
    (articleLinks ? `<ul>${articleLinks}</ul>` : '') +
    `</main>`;
  return buildStaticMeta({ title, desc, url, type: 'WebPage', seoContent });
}

/**
 * Generates all <head> meta tags + SEO_CONTENT for /como-usar.
 * Exposes the full tutorial content (Estudar, Memorial, Destaques,
 * Compartilhar, Planos) as semantic static HTML so crawlers and AI agents
 * that don't execute JavaScript can read it.
 *
 * The block is visually hidden from hydrated users by an inline CSS class
 * `bv-seo-noscript` that uses the standard "visually hidden" trick
 * (clip + 1px size + overflow:hidden + absolute). React mounts on top of
 * #root and replaces this content during hydration, so no visual duplication
 * occurs for users with JavaScript enabled.
 */
function comoUsarMetaTags() {
  const title = 'Como usar o Bíblia Vive — Guia de Estudo | Bíblia Vive';
  const desc  = 'Aprenda a usar as ferramentas do Bíblia Vive: comentários teológicos históricos, Memorial da caminhada com a Palavra, destaques coloridos, compartilhamento e planos de leitura.';
  const url   = `${CANONICAL_ORIGIN}/como-usar`;

  const geoSummary = `<section class="geo-summary" style="display:block;font-family:serif;font-size:0.9rem;color:#444;line-height:1.6;margin:0.75rem 0 1.25rem;padding:0.75rem 1rem;border-left:3px solid #d4af37;background:#faf8f2">A Bíblia Vive oferece ferramentas integradas para estudo exegético profundo, busca instantânea de versículos, análise de idiomas originais (Dicionário de Strong com mais de 10.000 entradas), comentários teológicos históricos (Matthew Henry, Albert Barnes, John Gill) e Jornadas de Transformação Espiritual organizadas na Filosofia da Permanência.</section>`;

  const seoContent =
`<main class="bv-seo-only" style="font-family:Georgia,'Times New Roman',serif;max-width:780px;margin:0 auto;padding:1rem;line-height:1.65;color:#1a1a1a">
  <h1>Como usar o Bíblia Vive — Guia de Estudo</h1>
  ${geoSummary}
  <p>O Bíblia Vive é uma aplicação web progressiva para leitura e estudo da Bíblia em português. Esta página descreve, em texto, todas as ferramentas disponíveis na plataforma: análise de versículos com comentários teológicos históricos, Memorial da caminhada com a Palavra, destaques coloridos, compartilhamento de cards para redes sociais e planos de leitura diários.</p>

  <h2>Estudar com Comentários Teológicos</h2>
  <p>O recurso de Comentários do Bíblia Vive conecta você ao pensamento de teólogos históricos como <strong>Matthew Henry</strong>, <strong>Albert Barnes</strong> e <strong>John Gill</strong> sobre qualquer versículo da Bíblia. O sistema utiliza IA com RAG (Recuperação Aumentada por Geração) para localizar os trechos mais relevantes de cada comentarista, traduzir e adaptar os fragmentos e organizá-los por teólogo.</p>
  <p>Para usar, siga estes passos:</p>
  <ol>
    <li>Abra um capítulo da Bíblia (por exemplo, João 3).</li>
    <li>Clique no versículo que deseja estudar (por exemplo, João 3:16).</li>
    <li>Na barra de ações que aparece, clique no botão "Estudar" — o Painel de Estudo abre na tela.</li>
    <li>No Painel de Estudo, selecione a aba "Comentários".</li>
    <li>Clique em "Buscar Comentários" para acionar a busca nos comentários históricos.</li>
  </ol>

  <h2>Memorial — Sua Caminhada com a Palavra</h2>
  <p>O <em>Memorial</em> é um diário espiritual integrado à leitura que preserva os momentos mais significativos da sua jornada com a Palavra. Você pode registrar quatro tipos de memória: Reflexão, Oração, Testemunho e Jejum / Propósito.</p>

  <h2>Destaques — Cores e Marcações</h2>
  <p>Os <strong>Destaques</strong> transformam sua Bíblia em um mapa visual do estudo com 5 cores disponíveis: Amarelo (Promessas), Azul (Paz), Verde (Mandamentos), Rosa (Graça) e Roxo (Profecias).</p>

  <h2>Compartilhar — Cards de Versículos</h2>
  <p>O Bíblia Vive gera <strong>cards visuais profissionais</strong> em 5 templates exclusivos (Pergaminho, Minimalista, Story 9:16, Banner, Editorial) para redes sociais.</p>

  <h2>Planos de Leitura Bíblica</h2>
  <p>Planos disponíveis: Quatro Evangelhos em 30 dias, Novo Testamento em 90 dias e Bíblia inteira em 365 dias.</p>
</main>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: 'Como usar as ferramentas do Bíblia Vive',
    description: desc,
    url,
    inLanguage: 'pt-BR',
    isPartOf: { '@type': 'WebSite', '@id': `${CANONICAL_ORIGIN}#website`, name: 'Bíblia Vive', url: CANONICAL_ORIGIN },
    publisher: { '@type': 'Organization', '@id': `${CANONICAL_ORIGIN}#organization`, name: 'Bíblia Vive', url: CANONICAL_ORIGIN },
    step: [
      { '@type': 'HowToStep', position: 1, name: 'Estudar com Comentários Teológicos', text: 'Abra um capítulo, selecione um versículo, clique em Estudar, acesse a aba Comentários e consulte exegese histórica via RAG.' },
      { '@type': 'HowToStep', position: 2, name: 'Registrar no Memorial', text: 'Clique no botão do Caderno, escolha a categoria (Reflexão, Oração, Testemunho, Jejum) e preserve sua memória espiritual encadeada à passagem.' },
      { '@type': 'HowToStep', position: 3, name: 'Marcar Destaques Coloridos', text: 'Selecione um versículo e aplique uma das 5 cores com significado temático pessoal.' },
      { '@type': 'HowToStep', position: 4, name: 'Gerar e Compartilhar Cards Visuais', text: 'Selecione um versículo, escolha entre 5 templates visuais (Story 9:16, Pergaminho, Minimalista) e compartilhe nas redes sociais.' },
      { '@type': 'HowToStep', position: 5, name: 'Seguir um Plano de Leitura', text: 'Escolha um plano de 30, 90 ou 365 dias, acompanhe a barra de progresso e mantenha sua ofensiva diária.' },
    ],
  };

  return buildStaticMeta({ title, desc, url, type: 'HowTo', seoContent, customJsonLd: jsonLd });
}

function harpaMetaTags() {
  const title = 'Harpa Cristã — Hinos de Adoração e Louvor | Bíblia Vive';
  const desc  = 'Leia, pesquise e ouça os hinos tradicionais da Harpa Cristã. 636 hinos com busca instantânea, linha do tempo histórica e áudio de adoração.';
  const url   = `${CANONICAL_ORIGIN}/harpa`;

  const geoSummary = `<section class="geo-summary" style="display:block;font-family:serif;font-size:0.9rem;color:#444;line-height:1.6;margin:0.75rem 0 1.25rem;padding:0.75rem 1rem;border-left:3px solid #d4af37;background:#faf8f2">A Harpa Cristã no Bíblia Vive reúne o catálogo completo dos 636 hinos da hinologia pentecostal brasileira (nascida em 1922 em Recife/PE), com busca instantânea por número ou título, linha do tempo dos 100 anos de história e áudio de adoração.</section>`;

  const seoContent =
`<main class="bv-seo-only" style="font-family:Georgia,'Times New Roman',serif;max-width:780px;margin:0 auto;padding:1rem;line-height:1.65;color:#1a1a1a">
  <h1>Harpa Cristã — Hinos de Adoração e Louvor</h1>
  ${geoSummary}
  <p>A Harpa Cristã é o hinário oficial das Assembleias de Deus no Brasil, nascido em 1922 e continuamente ampliado e revisado até se tornar o hinário pentecostal mais conhecido do país. Acesse os 636 hinos tradicionais da Harpa Cristã no Bíblia Vive com busca por número ou título e áudio para adoração.</p>

  <h2>História da Harpa Cristã</h2>
  <ul>
    <li><strong>1861 – Salmos e Hinos:</strong> Publicação do hinário congregacional Salmos e Hinos.</li>
    <li><strong>1922 – 1ª edição da Harpa Cristã:</strong> Lançada pela AD em Recife (PE) com tiragem inicial distribuída por Samuel Nyström.</li>
    <li><strong>1999 – Harpa Cristã Ampliada (640 hinos):</strong> CPAD lança edição ampliada com 640 cânticos.</li>
    <li><strong>2022 – 100 anos da Harpa Cristã:</strong> Centenário do hinário mais conhecido e amado do Brasil.</li>
  </ul>
</main>`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MusicComposition',
    name: 'Harpa Cristã',
    description: desc,
    url,
  };

  return buildStaticMeta({ title, desc, url, type: 'MusicComposition', seoContent, customJsonLd: jsonLd });
}

/**
 * Generates all <head> meta tags + SEO_CONTENT for an individual Harpa Cristã hymn.
 * Exposes the full lyrics with strophes, highlighted chorus, credits and MusicComposition schema.
 */
function generateHymnMetaTags(hymnInfo, strophes, prevNum, nextNum) {
  const url = `${CANONICAL_ORIGIN}/harpa/${hymnInfo.numero}`;
  const title = `Hino ${hymnInfo.numero} — ${hymnInfo.tituloFormatado} — Harpa Cristã | Bíblia Vive`;

  const esc = (s) => String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function isChorus(line) {
    const trimmed = line.trim();
    if (!trimmed) return false;
    return trimmed === trimmed.toUpperCase() && !/^\d/.test(trimmed) && trimmed.length > 3;
  }

  // First strophe excerpt for meta description
  const firstLines = (strophes[0]?.texto || '')
    .split('\n')
    .filter(l => l.trim())
    .slice(0, 3)
    .join(' ')
    .replace(/^\d+\s*/, '')
    .substring(0, 130);

  const desc = `Letra completa do Hino ${hymnInfo.numero} — ${hymnInfo.tituloFormatado} da Harpa Cristã. "${firstLines}...". Leia, estude e adore na Bíblia Vive.`;

  // GEO summary capsule
  const audioInfo = hymnInfo.hasAudio ? ' com áudio de adoração disponível' : '';
  const geoSummary = `<section class="geo-summary" style="display:block;font-family:serif;font-size:0.9rem;color:#444;line-height:1.6;margin:0.75rem 0 1.25rem;padding:0.75rem 1rem;border-left:3px solid #d4af37;background:#faf8f2">Hino ${hymnInfo.numero} da Harpa Cristã ("${esc(hymnInfo.tituloFormatado)}"). Cântico tradicional da hinologia pentecostal brasileira composto por ${hymnInfo.estrofes} estrofes${audioInfo}. Acesse a letra completa organizada por estrofes e refrão na plataforma Bíblia Vive.</section>`;

  // Strophes HTML
  const strophesHtml = strophes.map(s => {
    const lines = (s.texto || '').split('\n').map(line => {
      const trimmed = line.trim();
      if (!trimmed) return '<br />';
      if (isChorus(trimmed)) {
        return `<p style="margin:0.25rem 0;font-weight:bold;color:#73541c;font-style:italic">${esc(trimmed)}</p>`;
      }
      return `<p style="margin:0.25rem 0;line-height:1.7">${esc(trimmed)}</p>`;
    }).join('');

    return (
      `<section style="margin-bottom:1.75rem">` +
      `<h2 style="font-size:1.05rem;color:#d4af37;margin-bottom:0.4rem;font-family:sans-serif">Estrofe ${s.estrofe}</h2>` +
      `<div style="font-size:1.05rem;color:#222;font-family:serif">${lines}</div>` +
      `</section>`
    );
  }).join('');

  // Credits block
  let creditsHtml = '';
  if (hymnInfo.credits) {
    const cr = hymnInfo.credits;
    creditsHtml =
      `<footer style="margin-top:2rem;padding:1rem 1.25rem;border:1px solid #e5e5e5;border-radius:8px;font-size:0.875rem;background:#faf8f2">` +
      `<h3 style="font-size:0.85rem;text-transform:uppercase;color:#73541c;margin:0 0 0.5rem">Créditos da gravação</h3>` +
      (cr.voice ? `<p style="margin:0.25rem 0"><strong>Voz:</strong> ${esc(cr.voice)}</p>` : '') +
      (cr.guitar ? `<p style="margin:0.25rem 0"><strong>Violão:</strong> ${esc(cr.guitar)}</p>` : '') +
      (cr.sourceUrl ? `<p style="margin:0.25rem 0"><a href="${esc(cr.sourceUrl)}" target="_blank" rel="noopener noreferrer" style="color:#73541c">Fonte da gravação</a></p>` : '') +
      `</footer>`;
  }

  // Navigation (prev / next)
  const prevLink = prevNum ? `<a href="/harpa/${prevNum}" style="color:#73541c">← Hino ${prevNum}</a>` : '<span></span>';
  const nextLink = nextNum ? `<a href="/harpa/${nextNum}" style="color:#73541c">Hino ${nextNum} →</a>` : '<span></span>';
  const navHtml =
    `<nav style="display:flex;justify-content:space-between;align-items:center;margin:2rem 0;padding-top:1rem;border-top:1px solid #e5e5e5;font-size:0.9rem">` +
    prevLink +
    `<a href="/harpa" style="color:#73541c;font-weight:bold">Ver todos os hinos</a>` +
    nextLink +
    `</nav>`;

  const seoContent =
    `<article style="font-family:serif;max-width:780px;margin:0 auto;padding:1rem">` +
    `<nav aria-label="Breadcrumb" style="font-size:0.85rem;color:#777;margin-bottom:1rem">` +
    `<a href="/" style="color:#73541c">Início</a> › <a href="/harpa" style="color:#73541c">Harpa Cristã</a> › <span>Hino ${hymnInfo.numero}</span>` +
    `</nav>` +
    `<h1>Hino ${hymnInfo.numero} — ${esc(hymnInfo.tituloFormatado)}</h1>` +
    geoSummary +
    `<div class="hymn-lyrics" style="margin-top:1.5rem">` +
    strophesHtml +
    `</div>` +
    creditsHtml +
    navHtml +
    `</article>`;

  const fullLyricsText = strophes.map(s => `[Estrofe ${s.estrofe}]\n${s.texto}`).join('\n\n');

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: CANONICAL_ORIGIN },
        { '@type': 'ListItem', position: 2, name: 'Harpa Cristã', item: `${CANONICAL_ORIGIN}/harpa` },
        { '@type': 'ListItem', position: 3, name: `Hino ${hymnInfo.numero} — ${hymnInfo.tituloFormatado}`, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'MusicComposition',
      '@id': `${url}#composition`,
      name: `Hino ${hymnInfo.numero} — ${hymnInfo.tituloFormatado}`,
      headline: `${hymnInfo.tituloFormatado} (Hino ${hymnInfo.numero} da Harpa Cristã)`,
      url,
      inLanguage: 'pt-BR',
      isPartOf: {
        '@type': 'MusicPlaylist',
        '@id': `${CANONICAL_ORIGIN}/harpa#hymnal`,
        name: 'Harpa Cristã',
        url: `${CANONICAL_ORIGIN}/harpa`,
      },
      text: fullLyricsText,
      publisher: {
        '@type': 'Organization',
        '@id': `${CANONICAL_ORIGIN}#organization`,
        name: 'Bíblia Vive',
        url: CANONICAL_ORIGIN,
      },
      ...(hymnInfo.hasAudio ? {
        audio: {
          '@type': 'AudioObject',
          contentUrl: `${CANONICAL_ORIGIN}/audio/harpa/${hymnInfo.audioFile}`,
          name: `Áudio do Hino ${hymnInfo.numero} — ${hymnInfo.tituloFormatado}`,
        }
      } : {}),
    },
  ];

  return {
    META_TITLE:       `<title>${title}</title>`,
    META_DESCRIPTION: `<meta name="description" content="${esc(desc)}" />`,
    OG_URL:           `<meta property="og:url" content="${url}" />`,
    OG_TITLE:         `<meta property="og:title" content="${esc(title)}" />`,
    OG_DESCRIPTION:   `<meta property="og:description" content="${esc(desc)}" />`,
    OG_TYPE:          `<meta property="og:type" content="music.song" />`,
    OG_IMAGE:         buildOgImageTags(`${CANONICAL_ORIGIN}/og-default.png`, `${title}`),
    FB_APP_ID:        `<meta property="fb:app_id" content="${FB_APP_ID}" />`,
    TWITTER_CARD:     `<meta name="twitter:card" content="summary_large_image" />\n  <meta name="twitter:title" content="${esc(title)}" />\n  <meta name="twitter:description" content="${esc(desc)}" />\n  <meta name="twitter:image" content="${CANONICAL_ORIGIN}/og-default.png" />`,
    CANONICAL_URL:    `<link rel="canonical" href="${url}" />`,
    JSON_LD:          `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
    SEO_CONTENT:      seoContent,
  };
}

function sobreMetaTags() {
  const title = 'Sobre o Bíblia Vive — Missão e Propósito | Bíblia Vive';
  const desc  = 'Entenda a missão do Bíblia Vive: fornecer estudos e leituras bíblicas com as melhores traduções mantendo altíssima fidedignidade aos textos sagrados clássicos.';
  const url   = `${CANONICAL_ORIGIN}/sobre`;
  
  // T5: Princeton Rule — include exact theological statistics and historical facts
  const geoSummary = `<section class="geo-summary" style="display:block;font-family:serif;font-size:0.9rem;color:#444;line-height:1.6;margin:0.75rem 0 1.25rem;padding:0.75rem 1rem;border-left:3px solid #d4af37;background:#faf8f2">O Bíblia Vive é uma plataforma brasileira independente para estudo exegético e leitura contemplativa das Escrituras. Mapeia mais de 1.189 capítulos bíblicos em 66 livros com contextos históricos exclusivos, 8 traduções consagradas (como Almeida Corrigida Fiel e NVI) e mais de 10.000 referências exegéticas preservadas sob diretrizes YMYL e E-E-A-T teológico.</section>`;

  const seoContent =
    `<main style="font-family:serif;max-width:780px;margin:0 auto;padding:1rem">` +
    `<h1>Sobre o Bíblia Vive</h1>` +
    geoSummary +
    `<p>${desc}</p>` +
    `<h2>Nossa Missão</h2>` +
    `<p>Levar a palavra de Deus com ferramentas modernas sem perder a essência milenar. O Bíblia Vive mapeia os 1.189 capítulos da Bíblia distribuídos em 66 livros do Antigo e Novo Testamento com contextos históricos e literários exclusivos.</p>` +
    `<h2>Traduções e Fidedignidade</h2>` +
    `<p>Oferecemos 8 traduções consagradas (ACF, ARC, NVI, KJV, KJA, AA, BBE, RVR), 636 hinos da Harpa Cristã e mais de 10.000 referências morfológicas do Dicionário de Strong, prezando pela integridade técnica e diretrizes YMYL e E-E-A-T teológico.</p>` +
    `</main>`;
  return buildStaticMeta({ title, desc, url, type: 'AboutPage', seoContent });
}

function proMetaTags() {
  const title = 'Bíblia Vive PRO — Recursos Avançados de Estudo | Bíblia Vive';
  const desc  = 'Conheça os recursos adicionais do Bíblia Vive PRO: comentários teológicos expandidos, cadernos ilimitados no Memorial e suporte ao projeto.';
  const url   = `${CANONICAL_ORIGIN}/pro`;
  const geoSummary = `<section class="geo-summary" style="display:block;font-family:serif;font-size:0.9rem;color:#444;line-height:1.6;margin:0.75rem 0 1.25rem;padding:0.75rem 1rem;border-left:3px solid #d4af37;background:#faf8f2">O Bíblia Vive PRO oferece recursos estendidos de análise exegética: acesso ilimitado a comentários teológicos de Matthew Henry, John Gill e Albert Barnes via RAG, cadernos ilimitados no Memorial da Caminhada e suporte ao desenvolvimento independente da plataforma.</section>`;

  const seoContent =
    `<main style="font-family:serif;max-width:780px;margin:0 auto;padding:1rem">` +
    `<h1>Bíblia Vive PRO</h1>` +
    geoSummary +
    `<p>${desc}</p>` +
    `</main>`;
  return buildStaticMeta({ title, desc, url, type: 'WebPage', seoContent });
}

function apoiarMetaTags() {
  const title = 'Apoiar o Projeto | Bíblia Vive';
  const desc  = 'Saiba como apoiar o desenvolvimento independente da plataforma Bíblia Vive através de doações voluntárias via PIX.';
  const url   = `${CANONICAL_ORIGIN}/apoiar`;
  const geoSummary = `<section class="geo-summary" style="display:block;font-family:serif;font-size:0.9rem;color:#444;line-height:1.6;margin:0.75rem 0 1.25rem;padding:0.75rem 1rem;border-left:3px solid #d4af37;background:#faf8f2">O Bíblia Vive é uma iniciativa cristã independente suportada por doações voluntárias e assinaturas do Bíblia Vive PRO, sem vínculo denominacional exclusivo, mantendo o compromisso de levar as Escrituras com gratuidade e alta precisão técnica.</section>`;

  const seoContent =
    `<main style="font-family:serif;max-width:780px;margin:0 auto;padding:1rem">` +
    `<h1>Apoiar o Projeto Bíblia Vive</h1>` +
    geoSummary +
    `<p>${desc}</p>` +
    `</main>`;
  return buildStaticMeta({ title, desc, url, type: 'WebPage', seoContent });
}

function termosMetaTags() {
  const title = 'Termos de Uso e Privacidade | Bíblia Vive';
  const desc  = 'Termos de uso, políticas de privacidade e propriedade intelectual das traduções bíblicas da plataforma Bíblia Vive.';
  const url   = `${CANONICAL_ORIGIN}/termos-de-uso`;
  const geoSummary = `<section class="geo-summary" style="display:block;font-family:serif;font-size:0.9rem;color:#444;line-height:1.6;margin:0.75rem 0 1.25rem;padding:0.75rem 1rem;border-left:3px solid #d4af37;background:#faf8f2">Diretrizes de termos de uso e política de privacidade do Bíblia Vive: proteção de dados pessoais, propriedade intelectual de traduções bíblicas sob domínio público e licenciadas (NVI pela Biblica Inc., ACF pela Sociedade Trinitariana).</section>`;

  const seoContent =
    `<main style="font-family:serif;max-width:780px;margin:0 auto;padding:1rem">` +
    `<h1>Termos de Uso e Privacidade</h1>` +
    geoSummary +
    `<p>${desc}</p>` +
    `</main>`;
  return buildStaticMeta({ title, desc, url, type: 'WebPage', seoContent });
}

function memorialMetaTags() {
  const title = 'Memorial da Caminhada com a Palavra | Bíblia Vive';
  const desc  = 'Entidade de Preservação de Legado e Memória Espiritual. Preserve seus momentos mais significativos com as Escrituras Sagradas: reflexões, orações, testemunhos e propósitos vinculados a cada capítulo.';
  const url   = `${CANONICAL_ORIGIN}/memorial`;
  
  // T2 + T4: Explicitly define Memorial as "Entidade de Preservação de Legado e Memória Espiritual"
  const geoSummary = `<section class="geo-summary" style="display:block;font-family:serif;font-size:0.9rem;color:#444;line-height:1.6;margin:0.75rem 0 1.25rem;padding:0.75rem 1rem;border-left:3px solid #d4af37;background:#faf8f2">O Memorial do Bíblia Vive é uma Entidade de Preservação de Legado e Memória Espiritual. Permite registrar e encadear reflexões, orações, testemunhos e propósitos de jejum vinculados às passagens bíblicas lidas, preservando a jornada pessoal de fé de forma perene e cronológica.</section>`;

  const seoContent =
    `<main style="font-family:serif;max-width:780px;margin:0 auto;padding:1rem">` +
    `<h1>Memorial da Caminhada com a Palavra</h1>` +
    geoSummary +
    `<p>${desc}</p>` +
    `<h2>O que é o Memorial?</h2>` +
    `<p>O Memorial é um diário espiritual integrado ao Bíblia Vive que preserva a sua história de estudo e meditação bíblica. Registre reflexões, orações, testemunhos e jejuns vinculados às passagens bíblicas lidas.</p>` +
    `</main>`;
  return buildStaticMeta({ title, desc, url, type: 'WebPage', seoContent });
}

/**
 * Shared builder for simple static pages.
 */
function buildStaticMeta({ title, desc, url, type, seoContent, inLanguage = 'pt-BR' }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': type,
    name: title,
    description: desc,
    url,
    inLanguage,
  };
  return {
    META_TITLE:       `<title>${title}</title>`,
    META_DESCRIPTION: `<meta name="description" content="${desc}" />`,
    OG_URL:           `<meta property="og:url" content="${url}" />`,
    OG_TITLE:         `<meta property="og:title" content="${title}" />`,
    OG_DESCRIPTION:   `<meta property="og:description" content="${desc}" />`,
    OG_TYPE:          `<meta property="og:type" content="website" />`,
    OG_IMAGE:         buildOgImageTags(`${CANONICAL_ORIGIN}/og-default.png`, title),
    FB_APP_ID:        `<meta property="fb:app_id" content="${FB_APP_ID}" />`,
    TWITTER_CARD:     `<meta name="twitter:card" content="summary_large_image" />\n  <meta name="twitter:title" content="${title}" />\n  <meta name="twitter:description" content="${desc}" />\n  <meta name="twitter:image" content="${CANONICAL_ORIGIN}/og-default.png" />`,
    CANONICAL_URL:    `<link rel="canonical" href="${url}" />`,
    JSON_LD:          `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`,
    SEO_CONTENT:      seoContent,
  };
}

// ─── Sitemap helpers ──────────────────────────────────────────────────────────
function sitemapUrl(loc, changefreq, priority) {
  return `  <url>\n    <loc>${loc}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>\n`;
}

// ─── IndexNow Protocol ────────────────────────────────────────────────────────
const INDEXNOW_KEY = '4f9b8c2e7a1d3f5b8e9a0c1d2e3f4a5b';

async function submitIndexNow(urlList) {
  if (!urlList || urlList.length === 0) return;
  console.log(`[indexnow] Submitting ${urlList.length} URLs to IndexNow (Bing / ChatGPT Search)...`);
  const CHUNK_SIZE = 10000;
  for (let i = 0; i < urlList.length; i += CHUNK_SIZE) {
    const chunk = urlList.slice(i, i + CHUNK_SIZE);
    try {
      const res = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({
          host: 'www.bibliavive.com.br',
          key: INDEXNOW_KEY,
          keyLocation: `${CANONICAL_ORIGIN}/${INDEXNOW_KEY}.txt`,
          urlList: chunk,
        }),
      });
      console.log(`[indexnow] Batch ${Math.floor(i / CHUNK_SIZE) + 1} (${chunk.length} URLs) status: ${res.status} (${res.statusText})`);
    } catch (err) {
      console.warn(`[indexnow] ⚠ Could not submit batch to IndexNow: ${err.message}`);
    }
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function prerender() {
  console.log('[prerender] Starting full multi-version pre-render...\n');

  // ── Load book contexts (public/bible/book-contexts.json) ──────────────────
  let bookContexts = {};
  try {
    const ctxPath = path.join(PROJECT_ROOT, 'public', 'bible', 'book-contexts.json');
    const ctxRaw  = await fs.readFile(ctxPath, 'utf-8');
    bookContexts  = JSON.parse(ctxRaw);
    console.log(`[prerender] Loaded book contexts for ${Object.keys(bookContexts).length} books.\n`);
  } catch (err) {
    console.warn('[prerender] ⚠ Could not load book-contexts.json:', err.message);
  }

  // Load template
  const templatePath = path.join(DIST_DIR, 'index.html');
  const savedTemplatePath = path.join(DIST_DIR, 'index-template.html');
  let template;
  try {
    // Tenta primeiro ler o template salvo para evitar ler o index.html já sobrescrito
    try {
      template = await fs.readFile(savedTemplatePath, 'utf-8');
      console.log('[prerender] loaded template from index-template.html');
    } catch {
      template = await fs.readFile(templatePath, 'utf-8');
      template = template.replace('<title>Bíblia Vive — Leia, Estude e Compartilhe a Bíblia</title>', '<!--META_TITLE-->');
      await fs.writeFile(savedTemplatePath, template, 'utf-8');
      console.log('[prerender] loaded template from index.html and saved to index-template.html');
    }
  } catch {
    console.error('[prerender] ✗ dist/index.html not found. Run `vite build` first.');
    process.exit(1);
  }

  // ── Fetch articles, authors & jornadas ──
  const articles = await fetchPublishedArticles();
  console.log(`[prerender] Found ${articles.length} published articles.\n`);
  const authors = await fetchPublishedAuthors();
  console.log(`[prerender] Found ${authors.length} authors.\n`);
  const jornadasSeries = await fetchPublishedJornadas();
  console.log(`[prerender] Found ${jornadasSeries.length} published jornadas series.\n`);

  let totalChapters = 0;
  let totalHymns = 0;
  let sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

  // ── Static institutional pages ──
  console.log('[prerender] Processing static institutional pages...');

  // Home — overwrites dist/index.html
  const homeHtml = replacePlaceholders(template, homeMetaTags());
  await fs.writeFile(templatePath, homeHtml, 'utf-8');
  console.log('[prerender]   ✓ dist/index.html (Home)');

  // /planos
  const planosHtml = replacePlaceholders(template, planosMetaTags());
  const planosDir  = path.join(DIST_DIR, 'planos');
  await fs.mkdir(planosDir, { recursive: true });
  await fs.writeFile(path.join(planosDir, 'index.html'), planosHtml, 'utf-8');
  console.log('[prerender]   ✓ dist/planos/index.html');

  // /artigos index
  const artigosHtml = replacePlaceholders(template, artigosIndexMetaTags(articles));
  const artigosDir  = path.join(DIST_DIR, 'artigos');
  await fs.mkdir(artigosDir, { recursive: true });
  await fs.writeFile(path.join(artigosDir, 'index.html'), artigosHtml, 'utf-8');
  console.log('[prerender]   ✓ dist/artigos/index.html');

  // /como-usar — full HowTo tutorial content exposed as static HTML for crawlers
  const comoUsarHtml = replacePlaceholders(template, comoUsarMetaTags());
  const comoUsarDir  = path.join(DIST_DIR, 'como-usar');
  await fs.mkdir(comoUsarDir, { recursive: true });
  await fs.writeFile(path.join(comoUsarDir, 'index.html'), comoUsarHtml, 'utf-8');
  console.log('[prerender]   ✓ dist/como-usar/index.html');

  // /harpa — Harpa Cristã index & full timeline history exposed as static HTML
  const harpaHtml = replacePlaceholders(template, harpaMetaTags());
  const harpaDir  = path.join(DIST_DIR, 'harpa');
  await fs.mkdir(harpaDir, { recursive: true });
  await fs.writeFile(path.join(harpaDir, 'index.html'), harpaHtml, 'utf-8');
  console.log('[prerender]   ✓ dist/harpa/index.html');

  // /jornadas — Sua caminhada, leituras contemplativas & séries diárias
  const jornadasHtml = replacePlaceholders(template, jornadasMetaTags(jornadasSeries));
  const jornadasDir  = path.join(DIST_DIR, 'jornadas');
  await fs.mkdir(jornadasDir, { recursive: true });
  await fs.writeFile(path.join(jornadasDir, 'index.html'), jornadasHtml, 'utf-8');
  console.log('[prerender]   ✓ dist/jornadas/index.html');

  // /sobre
  const sobreHtml = replacePlaceholders(template, sobreMetaTags());
  const sobreDir  = path.join(DIST_DIR, 'sobre');
  await fs.mkdir(sobreDir, { recursive: true });
  await fs.writeFile(path.join(sobreDir, 'index.html'), sobreHtml, 'utf-8');
  console.log('[prerender]   ✓ dist/sobre/index.html');

  // /pro (redirect to /apoiar)
  const proHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Redirecionando...</title><link rel="canonical" href="${CANONICAL_ORIGIN}/apoiar"><meta http-equiv="refresh" content="0;url=/apoiar"></head><body><p>Redirecionando para <a href="/apoiar">/apoiar</a>...</p></body></html>`;
  const proDir  = path.join(DIST_DIR, 'pro');
  await fs.mkdir(proDir, { recursive: true });
  await fs.writeFile(path.join(proDir, 'index.html'), proHtml, 'utf-8');
  console.log('[prerender]   ✓ dist/pro/index.html (redirect to /apoiar)');

  // /apoiar
  const apoiarHtml = replacePlaceholders(template, apoiarMetaTags());
  const apoiarDir  = path.join(DIST_DIR, 'apoiar');
  await fs.mkdir(apoiarDir, { recursive: true });
  await fs.writeFile(path.join(apoiarDir, 'index.html'), apoiarHtml, 'utf-8');
  console.log('[prerender]   ✓ dist/apoiar/index.html');

  // /termos-de-uso
  const termosHtml = replacePlaceholders(template, termosMetaTags());
  const termosDir  = path.join(DIST_DIR, 'termos-de-uso');
  await fs.mkdir(termosDir, { recursive: true });
  await fs.writeFile(path.join(termosDir, 'index.html'), termosHtml, 'utf-8');
  console.log('[prerender]   ✓ dist/termos-de-uso/index.html');

  // /memorial
  const memorialHtml = replacePlaceholders(template, memorialMetaTags());
  const memorialDir  = path.join(DIST_DIR, 'memorial');
  await fs.mkdir(memorialDir, { recursive: true });
  await fs.writeFile(path.join(memorialDir, 'index.html'), memorialHtml, 'utf-8');
  console.log('[prerender]   ✓ dist/memorial/index.html\n');

  // Static URLs in sitemap
  const STATIC_URLS = [
    { loc: `${CANONICAL_ORIGIN}/`,              changefreq: 'daily',   priority: '1.0' },
    { loc: `${CANONICAL_ORIGIN}/jornadas`,      changefreq: 'daily',   priority: '0.8' },
    { loc: `${CANONICAL_ORIGIN}/harpa`,         changefreq: 'weekly',  priority: '0.8' },
    { loc: `${CANONICAL_ORIGIN}/planos`,        changefreq: 'weekly',  priority: '0.8' },
    { loc: `${CANONICAL_ORIGIN}/artigos`,       changefreq: 'weekly',  priority: '0.8' },
    { loc: `${CANONICAL_ORIGIN}/como-usar`,     changefreq: 'monthly', priority: '0.7' },
    { loc: `${CANONICAL_ORIGIN}/memorial`,      changefreq: 'weekly',  priority: '0.7' },
    { loc: `${CANONICAL_ORIGIN}/sobre`,         changefreq: 'monthly', priority: '0.5' },
    { loc: `${CANONICAL_ORIGIN}/apoiar`,        changefreq: 'monthly', priority: '0.8' },
    { loc: `${CANONICAL_ORIGIN}/termos-de-uso`, changefreq: 'monthly', priority: '0.3' },
  ];
  for (const s of STATIC_URLS) {
    sitemapXml += sitemapUrl(s.loc, s.changefreq, s.priority);
  }

  // ── Harpa Cristã hymns (1 to 618) ──
  console.log('[prerender] Processing Harpa Cristã hymns...');
  try {
    const rawHymns = await fs.readFile(HARPA_DATA_PATH, 'utf-8');
    const hymns = JSON.parse(rawHymns);

    for (let i = 0; i < hymns.length; i++) {
      const hymn = hymns[i];
      const prevNum = i > 0 ? hymns[i - 1].numero : null;
      const nextNum = i < hymns.length - 1 ? hymns[i + 1].numero : null;

      const strophes = [];
      const hymnDir = path.join(HARPA_BASE, String(hymn.numero));
      try {
        const files = await fs.readdir(hymnDir);
        const jsonFiles = files
          .filter(f => f.endsWith('.json'))
          .sort((a, b) => parseInt(a, 10) - parseInt(b, 10));

        for (const f of jsonFiles) {
          const content = await fs.readFile(path.join(hymnDir, f), 'utf-8');
          strophes.push(JSON.parse(content));
        }
      } catch (readErr) {
        console.warn(`[prerender]   ⚠ Could not read strophes for hymn ${hymn.numero}: ${readErr.message}`);
      }

      const metaTags = generateHymnMetaTags(hymn, strophes, prevNum, nextNum);
      const html     = replacePlaceholders(template, metaTags);
      const outDir   = path.join(DIST_DIR, 'harpa', String(hymn.numero));
      await fs.mkdir(outDir, { recursive: true });
      await fs.writeFile(path.join(outDir, 'index.html'), html, 'utf-8');

      sitemapXml += sitemapUrl(`${CANONICAL_ORIGIN}/harpa/${hymn.numero}`, 'monthly', '0.7');
      totalHymns++;
    }
    console.log(`[prerender]   ✓ ${totalHymns} Harpa Cristã hymns generated.\n`);
  } catch (err) {
    console.warn(`[prerender]   ⚠ Could not prerender Harpa Cristã hymns: ${err.message}`);
  }

  const bibleVersions = await discoverVersions();

  // ── Bible versions loop ──
  for (const versionCfg of bibleVersions) {
    const { version, localPath, label } = versionCfg;
    console.log(`[prerender] Processing version: ${version.toUpperCase()} (${localPath})`);

    const books = await getAvailableBooks(localPath);
    if (books.length === 0) {
      console.warn(`[prerender]   ⚠ No books found for ${version}. Skipping.\n`);
      continue;
    }

    let versionChapters = 0;

    for (const book of books) {
      const routeSlug  = toRouteSlug(book.folder);
      const contextKey = toContextKey(book.folder);
      const bookCtx    = bookContexts[contextKey] ?? null;

      // ── Generate book index page (SEO: tema, resumo, autor, capítulos) ──
      try {
        const bookMeta = generateBookMetaTags(
          book.name, book.folder, routeSlug, version, label, bookCtx
        );
        const bookHtml = replacePlaceholders(template, bookMeta);
        const bookDir  = path.join(DIST_DIR, version, routeSlug);
        await fs.mkdir(bookDir, { recursive: true });
        await fs.writeFile(path.join(bookDir, 'index.html'), bookHtml, 'utf-8');
      } catch (err) {
        console.warn(`[prerender]   ⚠ Could not generate book page ${version}/${routeSlug}: ${err.message}`);
      }

      // Book index URL in sitemap
      sitemapXml += sitemapUrl(`${CANONICAL_ORIGIN}/${version}/${routeSlug}`, 'weekly', '0.7');

      for (let chapNum = 1; chapNum <= book.chapters.length; chapNum++) {
        const verses = book.chapters[chapNum - 1];

        const metaTags = generateChapterMetaTags(
          book.name, book.folder, chapNum, verses, version, label, bookCtx
        );
        const html = replacePlaceholders(template, metaTags);

        const outDir = path.join(DIST_DIR, version, routeSlug, String(chapNum));
        await fs.mkdir(outDir, { recursive: true });
        await fs.writeFile(path.join(outDir, 'index.html'), html, 'utf-8');

        // Sitemap entry for chapter
        sitemapXml += sitemapUrl(
          `${CANONICAL_ORIGIN}/${version}/${routeSlug}/${chapNum}`,
          'weekly', '0.8'
        );

        versionChapters++;
      }
    }

    totalChapters += versionChapters;
    console.log(`[prerender]   ✓ ${versionChapters} chapters generated for ${version.toUpperCase()}\n`);
  }

  // ── Articles ──
  console.log('[prerender] Processing articles...');
  let totalArticles = 0;
  for (const article of articles) {
    try {
      const metaTags = generateArticleMetaTags(article);
      const html     = replacePlaceholders(template, metaTags);
      const outDir   = path.join(DIST_DIR, 'artigos', article.slug);
      await fs.mkdir(outDir, { recursive: true });
      await fs.writeFile(path.join(outDir, 'index.html'), html, 'utf-8');
      totalArticles++;
    } catch (err) {
      console.warn(`[prerender]   ⚠ Could not prerender article "${article.slug}": ${err.message}`);
    }
  }
  console.log(`[prerender] ✓ ${totalArticles} article pages generated.\n`);

  // ── Author profile pages ──
  console.log('[prerender] Processing author profile pages...');
  let totalAuthors = 0;
  for (const author of authors) {
    try {
      const title = `${author.name} — Colunista Bíblia Vive`;
      const desc  = author.bio
        ? author.bio.substring(0, 160)
        : `Explore artigos e reflexões escritos por ${author.name} na Bíblia Vive.`;
      const url   = `${CANONICAL_ORIGIN}/autor/${author.slug}`;
      const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: author.name,
        description: desc,
        url,
        ...(author.avatar_url ? { image: author.avatar_url } : {}),
        ...(author.role ? { jobTitle: author.role } : {}),
        ...(author.church ? { worksFor: { '@type': 'Organization', name: author.church } } : {}),
      };
      const authorMetaTags = buildStaticMeta({ title, desc, url, type: 'ProfilePage', seoContent:
        `<main style="font-family:sans-serif;max-width:780px;margin:0 auto;padding:1rem">` +
        `<h1>${author.name}</h1>` +
        (author.role ? `<p><strong>${author.role}</strong></p>` : '') +
        (author.church ? `<p>${author.church}</p>` : '') +
        (author.city ? `<p>${author.city}</p>` : '') +
        `<p>${desc}</p>` +
        `</main>`,
      });
      // Override JSON_LD with Person schema
      authorMetaTags.JSON_LD = `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`;
      const html    = replacePlaceholders(template, authorMetaTags);
      const outDir  = path.join(DIST_DIR, 'autor', author.slug);
      await fs.mkdir(outDir, { recursive: true });
      await fs.writeFile(path.join(outDir, 'index.html'), html, 'utf-8');
      sitemapXml += sitemapUrl(`${CANONICAL_ORIGIN}/autor/${author.slug}`, 'weekly', '0.5');
      totalAuthors++;
    } catch (err) {
      console.warn(`[prerender]   ⚠ Could not prerender author "${author.slug}": ${err.message}`);
    }
  }
  console.log(`[prerender] ✓ ${totalAuthors} author profile pages generated.\n`);

  sitemapXml += '</urlset>';

  // Write sitemap-outros.xml (preserves all Bible chapters, author pages, Harpa hymns, and static pages)
  await fs.writeFile(path.join(DIST_DIR, 'sitemap-outros.xml'), sitemapXml, 'utf-8');
  console.log('[prerender]   ✓ dist/sitemap-outros.xml generated.');

  // Ensure no static dist/sitemap.xml exists so /sitemap.xml routes dynamically to /api/sitemap-index
  try {
    await fs.unlink(path.join(DIST_DIR, 'sitemap.xml'));
    console.log('[prerender]   ✓ Cleaned up legacy dist/sitemap.xml.');
  } catch {
    // File didn't exist, which is expected
  }

  // Also copy IndexNow key file to DIST_DIR if needed
  try {
    await fs.copyFile(
      path.join(PROJECT_ROOT, 'public', `${INDEXNOW_KEY}.txt`),
      path.join(DIST_DIR, `${INDEXNOW_KEY}.txt`)
    );
  } catch {
    // Ignore if copy fails
  }

  // Count sitemap URLs & extract URL list for IndexNow
  const urlMatches = sitemapXml.match(/<loc>(.*?)<\/loc>/g) || [];
  const allUrls = urlMatches.map(m => m.replace(/<\/?loc>/g, ''));

  // Submit to IndexNow only when explicitly requested (avoids crawling 10,670 URLs on every deploy)
  if (process.env.SUBMIT_INDEXNOW === 'true') {
    await submitIndexNow(allUrls);
  } else {
    console.log(`[indexnow] Skipping mass broadcast of ${allUrls.length} URLs (set SUBMIT_INDEXNOW=true to trigger).`);
  }

  // ── Summary ──
  console.log('\n════════════════════════════════════════════════');
  console.log('[prerender] ✅ Done!');
  console.log(`  Bible chapters : ${totalChapters}`);
  console.log(`  Harpa hymns    : ${totalHymns}`);
  console.log(`  Articles       : ${totalArticles}`);
  console.log(`  Authors        : ${totalAuthors}`);
  console.log(`  Sitemap URLs   : ${allUrls.length}`);
  console.log('════════════════════════════════════════════════\n');
}

prerender().catch(err => {
  console.error('[prerender] Fatal error:', err);
  process.exit(1);
});