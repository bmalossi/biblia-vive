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

<!-- impeccable:design-map -->
Name: Bíblia Vive
Colors: primary: Aged Gold hsl(37 44% 61%); neutral: night-bg hsl(40 5% 12%); neutral: text-night hsl(42 26% 93%); accent: Botanical hsl(87 15% 60%); neutral: light-bg hsl(45 22% 96%) (+6 more in the sidecar)
Tokens: CSS `--bg`, `--bg-surface`, `--bg-raised`, `--bg-hover`, `--border-interactive`, `--text-secondary`, `--primary`, `--primary-hover`, `--success`, `--warning`, `--info`, `--graphite-50..900`, `--stone-50..900` (via `hsl(var(--...))`); Tailwind `app.*`, `primary.*`, `gold.*`, `border-interactive`, `success`, `warning`, `info`, `memorial.*`; TS `GRAPHITE_SCALE`, `STONE_SCALE`, `AGED_GOLD_TOKENS`, `SEMANTIC_STATUS_TOKENS`, `THEME_TOKENS`, `getThemeTokens` (detalhes em `.impeccable/design-full.md`).
Fonts: Lora (display, headline, title, reading); DM Sans (body, label); DM Mono (mono)
Spacing: xs 4px, sm 8px, md 16px, lg 24px, xl 32px
Radius: sm 4px, md 6px, lg 8px, full 9999px
North Star: "Graphite & Aged Gold — Editorial Contemplativo" (*A Palavra como luz, o grafite como silêncio.*)
Elevation:
- Tonal Layering silencioso entre fundo (`#1F1E1C`), superfície (`#292723`) e superfície elevada (`#302D28`), sem sombras pesadas nem glassmorphism.
- Tátil Suave (`.btn-puffed`) para botões principais de navegação.
- Foco e Estado Ativo (`ring`): Borda/anel nítido em Aged Gold (`#C7A56F`) via `:focus-visible`, sem halos difusos ou brilhos pulsantes.
Don't:
- Don't aplicar dourado indiscriminado em todos os títulos, ícones, bordas ou botões; manter a proporção editorial com Grafite predominante e Marfim (`#F1EEE7`) na leitura.
- Don't utilizar gradientes genéricos, texto com gradiente, glow neon, glassmorphism (`backdrop-blur-*`), orbs borrados ou arcos/círculos concêntricos decorativos ("AI-slop").
- Don't usar o verde botânico (`#9BA98A`) como segunda cor primária; restringir ao contexto semântico de progresso, jornadas e metas concluídas.
- Don't usar pretos puros (`#000000`) ou brancos puros (`#ffffff`) como superfícies de leitura, nem quebrar o tema White.
- Don't hardcodar hex/rgba para superfícies ou acentos nem usar `var(--token)` sem `hsl(...)` em CSS puro.
Do:
- Do priorizar a legibilidade da Palavra em Marfim (`#F1EEE7`) sobre Grafite (`#1F1E1C`) com tipografia *Lora* (entrelinha 1.6 a 1.7) e números de versículo discretos.
- Do usar Aged Gold (`#C7A56F` no Dark / `#7F602F` no White) seletivamente para CTAs primários, navegação ativa, item selecionado, localizadores editoriais e foco.
- Do preservar diferenciação tonal clara entre fundo, superfície, superfície elevada, borda estrutural (`#46423B`) e borda interativa (`#797165`).
- Do garantir contraste WCAG 2.2 AA/AAA e alvos de toque mínimos de 44x44px em controles interativos.
- Do consumir exclusivamente tokens semânticos documentados em `.impeccable/design-full.md`.
Full: .impeccable/design-full.md (read a section when you need its detail)
