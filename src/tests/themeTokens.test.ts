import { describe, it, expect, beforeEach } from "vitest";
import {
  GRAPHITE_SCALE,
  STONE_SCALE,
  AGED_GOLD_TOKENS,
  ACCENT_TOKENS,
  GOLD_TOKENS,
  SEMANTIC_STATUS_TOKENS,
  MEMORIAL_TOKENS,
  THEME_TOKENS,
  getThemeTokens,
  setTheme,
  type ColorScaleStep,
  type Theme,
} from "@/lib/themes";

const EXPECTED_STEPS: ColorScaleStep[] = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
const HEX_REGEX = /^#[0-9A-F]{6}$/;
const HSL_REGEX = /^\d{1,3}\s+\d{1,3}%\s+\d{1,3}%$/;
const OKLCH_REGEX = /^\d{1,3}\.\d%\s+\d\.\d{3}\s+\d{1,3}$/;

describe("Design Tokens — Graphite & Aged Gold (Dark e White)", () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = '<meta name="theme-color" content="#1F1E1C" />';
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.classList.remove("dark");
  });

  it("expõe os 10 degraus completos das escalas Graphite e Stone com formatos válidos", () => {
    for (const step of EXPECTED_STEPS) {
      const g = GRAPHITE_SCALE[step];
      expect(g).toBeDefined();
      expect(g.hex).toMatch(HEX_REGEX);
      expect(g.hsl).toMatch(HSL_REGEX);
      expect(g.oklch).toMatch(OKLCH_REGEX);
      expect(g.cssVar).toBe(`--graphite-${step}`);

      const s = STONE_SCALE[step];
      expect(s).toBeDefined();
      expect(s.hex).toMatch(HEX_REGEX);
      expect(s.hsl).toMatch(HSL_REGEX);
      expect(s.oklch).toMatch(OKLCH_REGEX);
      expect(s.cssVar).toBe(`--stone-${step}`);
    }
  });

  it("expõe a paleta Graphite & Aged Gold e estados semânticos no modo Dark", () => {
    expect(AGED_GOLD_TOKENS.primaryDark.hex).toBe("#C7A56F");
    expect(AGED_GOLD_TOKENS.primaryHoverDark.hex).toBe("#D5B785");
    expect(AGED_GOLD_TOKENS.primaryForegroundDark.hex).toBe("#201C16");
    expect(ACCENT_TOKENS.primaryDark.hex).toBe("#C7A56F");
    expect(ACCENT_TOKENS.primaryLight.hex).toBe("#7F602F");
    expect(ACCENT_TOKENS.ornament.hex).toBe("#797165");
    expect(GOLD_TOKENS).toBe(ACCENT_TOKENS);

    expect(SEMANTIC_STATUS_TOKENS.dark.success.hex).toBe("#9BA98A");
    expect(SEMANTIC_STATUS_TOKENS.dark.warning.hex).toBe("#D4B079");
    expect(SEMANTIC_STATUS_TOKENS.dark.destructive.hex).toBe("#D29A90");
    expect(SEMANTIC_STATUS_TOKENS.dark.info.hex).toBe("#9EAFBE");

    expect(MEMORIAL_TOKENS.revelation.cssVar).toBe("--memorial-revelation");
    expect(MEMORIAL_TOKENS.prayer.cssVar).toBe("--memorial-prayer");
    expect(MEMORIAL_TOKENS.testimony.cssVar).toBe("--memorial-testimony");
    expect(MEMORIAL_TOKENS.altar.cssVar).toBe("--memorial-altar");
  });

  it("mapeia todos os papéis semânticos para light, dark e alias sepia via getThemeTokens", () => {
    const themes: Theme[] = ["light", "dark", "sepia"];
    for (const theme of themes) {
      const tokens = getThemeTokens(theme);
      expect(tokens).toBe(THEME_TOKENS[theme]);
      expect(tokens.background.hex).toMatch(HEX_REGEX);
      expect(tokens.surface.hex).toMatch(HEX_REGEX);
      expect(tokens.surfaceElevated.hex).toMatch(HEX_REGEX);
      expect(tokens.card.hex).toMatch(HEX_REGEX);
      expect(tokens.border.hex).toMatch(HEX_REGEX);
      expect(tokens.borderInteractive.hex).toMatch(HEX_REGEX);
      expect(tokens.textPrimary.hex).toMatch(HEX_REGEX);
      expect(tokens.textSecondary.hex).toMatch(HEX_REGEX);
      expect(tokens.textMuted.hex).toMatch(HEX_REGEX);
      expect(tokens.accent.hex).toMatch(HEX_REGEX);
      expect(tokens.accentHover.hex).toMatch(HEX_REGEX);
      expect(tokens.accentOrnament.hex).toMatch(HEX_REGEX);
      expect(tokens.accentTint.hex).toMatch(HEX_REGEX);
      expect(tokens.accentForeground.hex).toMatch(HEX_REGEX);
      expect(tokens.success.hex).toMatch(HEX_REGEX);
      expect(tokens.warning.hex).toMatch(HEX_REGEX);
      expect(tokens.destructive.hex).toMatch(HEX_REGEX);
      expect(tokens.info.hex).toMatch(HEX_REGEX);
      expect(tokens.themeColor).toBe(tokens.background.hex);
    }

    const light = getThemeTokens("light");
    expect(light.background.hex).toBe("#F8F7F4");
    expect(light.accent.hex).toBe("#7F602F");
    expect(getThemeTokens("sepia")).toBe(light);

    const dark = getThemeTokens("dark");
    expect(dark.background.hex).toBe("#1F1E1C");
    expect(dark.surface.hex).toBe("#292723");
    expect(dark.surfaceElevated.hex).toBe("#302D28");
    expect(dark.border.hex).toBe("#46423B");
    expect(dark.borderInteractive.hex).toBe("#797165");
    expect(dark.textPrimary.hex).toBe("#F1EEE7");
    expect(dark.textSecondary.hex).toBe("#BEB8AE");
    expect(dark.textMuted.hex).toBe("#A39C90");
    expect(dark.accent.hex).toBe("#C7A56F");
  });

  it("sincroniza data-theme, classe .dark e meta theme-color ao chamar setTheme", () => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

    setTheme("light");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(meta?.getAttribute("content")).toBe("#F8F7F4");

    setTheme("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(meta?.getAttribute("content")).toBe("#1F1E1C");
  });
});
