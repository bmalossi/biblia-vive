---
name: Bíblia Vive
description: Plataforma de Permanência nas Escrituras
colors:
  primary: "hsl(37 44% 61%)"
  primary-hover: "hsl(37 49% 68%)"
  primary-foreground: "hsl(36 19% 11%)"
  primary-light: "hsl(37 46% 34%)"
  primary-ornament: "hsl(36 9% 44%)"
  accent-tint: "hsl(39 38% 88%)"
  accent-tint-dark: "hsl(37 22% 20%)"
  light-bg: "hsl(45 22% 96%)"
  light-surface: "hsl(42 29% 91%)"
  light-raised: "hsl(42 15% 83%)"
  night-bg: "hsl(40 5% 12%)"
  night-surface: "hsl(40 8% 15%)"
  night-raised: "hsl(38 9% 17%)"
  text-ink: "hsl(40 5% 12%)"
  text-muted: "hsl(40 2% 32%)"
  text-night: "hsl(42 26% 93%)"
  text-night-secondary: "hsl(37 11% 71%)"
  text-night-muted: "hsl(38 9% 60%)"
  success: "hsl(87 15% 60%)"
  warning: "hsl(36 51% 65%)"
  destructive: "hsl(9 42% 69%)"
  info: "hsl(208 20% 68%)"
  memorial-revelation: "hsl(37 44% 61%)"
  memorial-prayer: "hsl(208 20% 68%)"
  memorial-testimony: "hsl(87 15% 60%)"
  memorial-altar: "hsl(37 11% 71%)"
  border: "hsl(36 6% 84%)"
  border-night: "hsl(38 9% 25%)"
  border-interactive: "hsl(36 9% 44%)"
typography:
  display:
    fontFamily: "Lora, Georgia, serif"
    fontSize: "clamp(2rem, 5vw, 3rem)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Lora, Georgia, serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.3
  title:
    fontFamily: "Lora, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.4
  body:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  reading:
    fontFamily: "Lora, Georgia, serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "DM Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    letterSpacing: "0.02em"
  mono:
    fontFamily: "DM Mono, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  button-secondary:
    backgroundColor: "{colors.night-surface}"
    textColor: "{colors.text-night}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  card-default:
    backgroundColor: "{colors.night-surface}"
    textColor: "{colors.text-night}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

# Design System: Bíblia Vive

## Overview

**Direção Visual: "Graphite & Aged Gold — Editorial Contemplativo"**  
**Conceito Central: *A Palavra como luz, o grafite como silêncio.***

O Bíblia Vive é concebido como um refúgio digital de permanência, recolhimento e contemplação diária na Palavra de Deus. A experiência visual une a sobriedade silenciosa do grafite encorpado (`#1F1E1C`) à luz editorial pontual e acolhedora do dourado envelhecido (`#C7A56F`), com tipografia em marfim (`#F1EEE7`) e verde botânico dessaturado (`#9BA98A`) reservado a sinais semânticos de progresso e crescimento espiritual.

Aqui, o design existe em posição de serviço: na leitura (modo *Read*), a Palavra permanece protagonista sem ruído cromático; nas superfícies operacionais (modo *Operate*), a diferenciação tonal entre fundo, superfície, superfície elevada, borda estrutural e borda interativa sustenta clareza, hierarquia e interação confortável.

---

## Colors

### Dark Theme — Graphite & Aged Gold (`[data-theme="dark"]`, `.dark`)
- **Background (`--bg`):** `#1F1E1C` (`hsl(40 5% 12%)`, `oklch(23.5% 0.004 85)`) — fundamento grafite preservado.
- **Surface (`--bg-surface`):** `#292723` (`hsl(40 8% 15%)`, `oklch(27.3% 0.008 85)`) — cards, barra de busca, painéis principais.
- **Surface elevated / hover (`--bg-raised`, `--bg-hover`):** `#302D28` (`hsl(38 9% 17%)`, `oklch(29.9% 0.010 81)`).
- **Border (`--border`):** `#46423B` (`hsl(38 9% 25%)`, `oklch(38.1% 0.013 82)`) — divisórias sutis.
- **Interactive border (`--border-interactive`):** `#797165` (`hsl(36 9% 44%)`, `oklch(55.2% 0.021 78)`) — borda interativa/hover (≥ 3.10:1 UI).
- **Foreground / Ivory (`--text`):** `#F1EEE7` (`hsl(42 26% 93%)`, `oklch(95.0% 0.010 87)`) — 14.38:1 AAA sobre `#1F1E1C`.
- **Foreground secondary (`--text-secondary`):** `#BEB8AE` (`hsl(37 11% 71%)`, `oklch(78.5% 0.016 81)`) — 8.45:1 AAA sobre `#1F1E1C`.
- **Foreground muted (`--text-muted`):** `#A39C90` (`hsl(38 9% 60%)`, `oklch(69.5% 0.019 81)`) — 6.12:1 AA sobre `#1F1E1C`.
- **Primary / Aged Gold (`--primary`, `--gold`, `--ring`):** `#C7A56F` (`hsl(37 44% 61%)`, `oklch(74.0% 0.082 79)`) — 7.17:1 AAA sobre `#1F1E1C` / 6.42:1 AA sobre `#292723`.
- **Primary hover (`--primary-hover`, `--gold-hover`):** `#D5B785` (`hsl(37 49% 68%)`, `oklch(79.4% 0.074 80)`).
- **Primary foreground (`--primary-foreground`, `--gold-foreground`):** `#201C16` (`hsl(36 19% 11%)`, `oklch(22.9% 0.013 78)`) — 7.30:1 AAA sobre `#C7A56F` e 8.83:1 AAA sobre `#D5B785`.
- **Selection / Active Tint (`--gold-bg`):** `#3E3528` (`hsl(37 22% 20%)`) — destaque suave de seleção mantendo 5.18:1 AA com `#C7A56F` e > 10:1 AAA com `#F1EEE7`.
- **Success / Botanical (`--success`):** `#9BA98A` (`hsl(87 15% 60%)`, `oklch(71.5% 0.046 127)`) — 6.69:1 AA sobre `#1F1E1C` / 5.99:1 AA sobre `#292723`.
- **Warning (`--warning`):** `#D4B079` (`hsl(36 51% 65%)`, `oklch(77.7% 0.083 78)`) — 7.30:1 AAA sobre `#292723`.
- **Destructive (`--destructive`):** `#D29A90` (`hsl(9 42% 69%)`, `oklch(73.7% 0.069 30)`) — 6.95:1 AA sobre `#1F1E1C`.
- **Info (`--info`):** `#9EAFBE` (`hsl(208 20% 68%)`, `oklch(74.6% 0.029 245)`) — 6.62:1 AA sobre `#292723`.

### White Theme — Graphite & Stone + Bronze/Botanical (`:root`, `[data-theme="light"]`, `[data-theme="sepia"]` alias)
- **Canvas / Surface / Raised:** `--graphite-50` (`#F8F7F4`), `--stone-100` (`#EFEBE2`), `--stone-200` (`#DAD6CD`).
- **Tinta Primária / Secundária / Amortecida:** `#1F1E1C` (15.55:1 AAA), `#3B3A38` (`--graphite-800`, 9.55:1 AAA sobre superfície), `#535250` (`--graphite-700`, 6.56:1 AA sobre superfície e 5.38:1 AA sobre card elevado).
- **Primary / Aged Gold Light (`--primary`):** `#7F602F` (`hsl(37 46% 34%)`) — 5.42:1 AA sobre `#F8F7F4` e 4.88:1 AA sobre `#EFEBE2`; hover `#6A4F25` (`hsl(37 48% 28%)`).
- **Success / Warning / Destructive / Info Light:** `#4F6642` (5.33:1 AA), `#896024`, `#9F4638` (5.75:1 AA), `#426380` (5.30:1 AA).

### Design Tokens & Fontes de Verdade (Código)
- **Camada CSS (`src/index.css`):** Define `--graphite-50..900`, `--stone-50..900` e todos os papéis semânticos em `:root` (`light`/`sepia`) e `[data-theme="dark"], .dark`. Em CSS puro, usar sempre `hsl(var(--token))`.
- **Camada Tailwind (`tailwind.config.ts`):** Expõe `border-interactive`, `app.hover`, `app.text-secondary`, `primary.hover`, `gold.hover`, `success`, `warning`, `info`, `graphite.*`, `stone.*`, `memorial.*`.
- **Camada TypeScript (`src/lib/themeTokens.ts`, reexportada por `src/lib/themes.ts`):** Exporta `GRAPHITE_SCALE`, `STONE_SCALE`, `AGED_GOLD_TOKENS`, `ACCENT_TOKENS`, `GOLD_TOKENS`, `SEMANTIC_STATUS_TOKENS`, `MEMORIAL_TOKENS`, `THEME_TOKENS` e `getThemeTokens(theme)`.

### Named Rules
- **A Regra da Centralidade da Palavra:** A Escritura em Marfim (`#F1EEE7`) sobre Grafite (`#1F1E1C`) tem silêncio e autoridade absoluta; números de versículo e divisórias recuam em neutralidade.
- **A Regra do Uso Intencional de Aged Gold & Botanical:** `#C7A56F` destaca CTAs primários, navegação ativa, item selecionado e foco; `#9BA98A` sinaliza progresso e conclusão em planos e jornadas. Nunca aplicar dourado em todos os títulos, ícones ou bordas.
- **A Regra Anti-AI-Slop:** Proibidos gradientes genéricos/metálicos, texto em gradiente, glow/neon, glassmorphism (`backdrop-blur-*`), orbs borrados e arcos/círculos concêntricos meramente decorativos.

---

## Typography, Layout, Elevation & Components

- **Tipografia preservada:** *Lora* (display, headline, title, texto bíblico `18px`, line-height `1.7`), *DM Sans* (interface funcional), *DM Mono* (referências/lemas/metadados), *Noto Serif Hebrew* (originais). Largura máxima de leitura contida em `860px`.
- **Elevação tonal:** Profundidade construída por degraus de luminosidade (`#1F1E1C` → `#292723` → `#302D28`) e bordas discretas (`#46423B` / `#797165`), sem sombras pesadas nem translucidez artificiosa.
- **Acessibilidade:** Contraste WCAG 2.2 AA/AAA verificado para texto (≥ 4.5:1) e controles de borda interativa (≥ 3.0:1), foco visível via `:focus-visible` (`--ring`), e alvos de toque mínimos de 44x44px.
