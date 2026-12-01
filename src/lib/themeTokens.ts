import type { Theme } from "./themes";

export type ColorScaleStep = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;

export interface ColorTokenValue {
  readonly hex: string;
  readonly hsl: string;
  readonly oklch: string;
  readonly cssVar: string;
}

export const GRAPHITE_SCALE: Record<ColorScaleStep, ColorTokenValue> = {
  50: { hex: "#F8F7F4", hsl: "45 22% 96%", oklch: "97.6% 0.004 91", cssVar: "--graphite-50" },
  100: { hex: "#ECEBE8", hsl: "45 10% 92%", oklch: "94.0% 0.004 91", cssVar: "--graphite-100" },
  200: { hex: "#D9D7D4", hsl: "36 6% 84%", oklch: "88.0% 0.005 78", cssVar: "--graphite-200" },
  300: { hex: "#BFBDB8", hsl: "43 5% 74%", oklch: "79.9% 0.007 89", cssVar: "--graphite-300" },
  400: { hex: "#A3A19F", hsl: "30 2% 63%", oklch: "71.0% 0.004 68", cssVar: "--graphite-400" },
  500: { hex: "#878683", hsl: "45 2% 52%", oklch: "62.0% 0.005 91", cssVar: "--graphite-500" },
  600: { hex: "#6D6C69", hsl: "45 2% 42%", oklch: "53.1% 0.005 91", cssVar: "--graphite-600" },
  700: { hex: "#535250", hsl: "40 2% 32%", oklch: "43.9% 0.003 85", cssVar: "--graphite-700" },
  800: { hex: "#3B3A38", hsl: "40 3% 23%", oklch: "34.9% 0.004 85", cssVar: "--graphite-800" },
  900: { hex: "#1F1E1C", hsl: "40 5% 12%", oklch: "23.5% 0.004 85", cssVar: "--graphite-900" },
};

export const STONE_SCALE: Record<ColorScaleStep, ColorTokenValue> = {
  50: { hex: "#FBF6ED", hsl: "39 64% 96%", oklch: "97.5% 0.013 82", cssVar: "--stone-50" },
  100: { hex: "#EFEBE2", hsl: "42 29% 91%", oklch: "94.1% 0.013 87", cssVar: "--stone-100" },
  200: { hex: "#DAD6CD", hsl: "42 15% 83%", oklch: "87.7% 0.013 87", cssVar: "--stone-200" },
  300: { hex: "#C1BDB5", hsl: "40 9% 73%", oklch: "79.9% 0.012 85", cssVar: "--stone-300" },
  400: { hex: "#A5A199", hsl: "40 6% 62%", oklch: "71.0% 0.012 85", cssVar: "--stone-400" },
  500: { hex: "#89867E", hsl: "44 4% 52%", oklch: "62.0% 0.012 90", cssVar: "--stone-500" },
  600: { hex: "#6F6B63", hsl: "40 6% 41%", oklch: "52.9% 0.013 85", cssVar: "--stone-600" },
  700: { hex: "#56524B", hsl: "38 7% 32%", oklch: "44.0% 0.012 82", cssVar: "--stone-700" },
  800: { hex: "#3D3A33", hsl: "42 9% 22%", oklch: "34.9% 0.013 88", cssVar: "--stone-800" },
  900: { hex: "#27241D", hsl: "42 15% 13%", oklch: "26.1% 0.013 88", cssVar: "--stone-900" },
};

export const AGED_GOLD_TOKENS = {
  primaryDark: { hex: "#C7A56F", hsl: "37 44% 61%", oklch: "74.0% 0.082 79", cssVar: "--primary" },
  primaryHoverDark: { hex: "#D5B785", hsl: "37 49% 68%", oklch: "79.4% 0.074 80", cssVar: "--primary-hover" },
  primaryForegroundDark: { hex: "#201C16", hsl: "36 19% 11%", oklch: "22.9% 0.013 78", cssVar: "--primary-foreground" },
  primaryLight: { hex: "#7F602F", hsl: "37 46% 34%", oklch: "51.0% 0.077 77", cssVar: "--primary" },
  primaryHoverLight: { hex: "#6A4F25", hsl: "37 48% 28%", oklch: "44.7% 0.069 76", cssVar: "--primary-hover" },
  ornamentDark: { hex: "#797165", hsl: "36 9% 44%", oklch: "55.2% 0.021 78", cssVar: "--border-interactive" },
  ornamentLight: GRAPHITE_SCALE[600],
  tintDark: { hex: "#3E3528", hsl: "37 22% 20%", oklch: "33.5% 0.025 78", cssVar: "--gold-bg" },
  tintLight: { hex: "#ECE3D3", hsl: "39 38% 88%", oklch: "91.6% 0.022 83", cssVar: "--gold-bg" },
} as const satisfies Record<string, ColorTokenValue>;

export const ACCENT_TOKENS = {
  primaryLight: AGED_GOLD_TOKENS.primaryLight,
  ornament: AGED_GOLD_TOKENS.ornamentDark,
  primaryDark: AGED_GOLD_TOKENS.primaryDark,
  tintLight: AGED_GOLD_TOKENS.tintLight,
  tintDark: AGED_GOLD_TOKENS.tintDark,
} as const satisfies Record<string, ColorTokenValue>;

/** Compatibility alias retained for existing imports; maps to Graphite & Aged Gold. */
export const GOLD_TOKENS = ACCENT_TOKENS;

export const SEMANTIC_STATUS_TOKENS = {
  dark: {
    success: { hex: "#9BA98A", hsl: "87 15% 60%", oklch: "71.5% 0.046 127", cssVar: "--success" },
    warning: { hex: "#D4B079", hsl: "36 51% 65%", oklch: "77.7% 0.083 78", cssVar: "--warning" },
    destructive: { hex: "#D29A90", hsl: "9 42% 69%", oklch: "73.7% 0.069 30", cssVar: "--destructive" },
    info: { hex: "#9EAFBE", hsl: "208 20% 68%", oklch: "74.6% 0.029 245", cssVar: "--info" },
  },
  light: {
    success: { hex: "#4F6642", hsl: "98 21% 33%", oklch: "48.1% 0.062 135", cssVar: "--success" },
    warning: { hex: "#896024", hsl: "36 58% 34%", oklch: "52.1% 0.092 73", cssVar: "--warning" },
    destructive: { hex: "#9F4638", hsl: "8 48% 42%", oklch: "50.7% 0.122 31", cssVar: "--destructive" },
    info: { hex: "#426380", hsl: "208 32% 38%", oklch: "48.7% 0.061 246", cssVar: "--info" },
  },
} as const;

export const MEMORIAL_TOKENS = {
  revelation: {
    cssVar: "--memorial-revelation",
    lightHsl: AGED_GOLD_TOKENS.primaryLight.hsl,
    darkHsl: AGED_GOLD_TOKENS.primaryDark.hsl,
  },
  prayer: {
    cssVar: "--memorial-prayer",
    lightHsl: SEMANTIC_STATUS_TOKENS.light.info.hsl,
    darkHsl: SEMANTIC_STATUS_TOKENS.dark.info.hsl,
  },
  testimony: {
    cssVar: "--memorial-testimony",
    lightHsl: SEMANTIC_STATUS_TOKENS.light.success.hsl,
    darkHsl: SEMANTIC_STATUS_TOKENS.dark.success.hsl,
  },
  altar: {
    cssVar: "--memorial-altar",
    lightHsl: GRAPHITE_SCALE[700].hsl,
    darkHsl: "37 11% 71%",
  },
} as const;

export interface ThemeSemanticTokens {
  readonly background: ColorTokenValue;
  readonly surface: ColorTokenValue;
  readonly surfaceElevated: ColorTokenValue;
  readonly card: ColorTokenValue;
  readonly border: ColorTokenValue;
  readonly borderInteractive: ColorTokenValue;
  readonly textPrimary: ColorTokenValue;
  readonly textSecondary: ColorTokenValue;
  readonly textMuted: ColorTokenValue;
  readonly accent: ColorTokenValue;
  readonly accentHover: ColorTokenValue;
  readonly accentOrnament: ColorTokenValue;
  readonly accentTint: ColorTokenValue;
  readonly accentForeground: ColorTokenValue;
  readonly success: ColorTokenValue;
  readonly warning: ColorTokenValue;
  readonly destructive: ColorTokenValue;
  readonly info: ColorTokenValue;
  readonly themeColor: string;
}

const WHITE_THEME_TOKENS: ThemeSemanticTokens = {
  background: GRAPHITE_SCALE[50],
  surface: STONE_SCALE[100],
  surfaceElevated: STONE_SCALE[200],
  card: STONE_SCALE[200],
  border: GRAPHITE_SCALE[200],
  borderInteractive: GRAPHITE_SCALE[500],
  textPrimary: GRAPHITE_SCALE[900],
  textSecondary: GRAPHITE_SCALE[800],
  textMuted: GRAPHITE_SCALE[700],
  accent: AGED_GOLD_TOKENS.primaryLight,
  accentHover: AGED_GOLD_TOKENS.primaryHoverLight,
  accentOrnament: AGED_GOLD_TOKENS.ornamentLight,
  accentTint: AGED_GOLD_TOKENS.tintLight,
  accentForeground: GRAPHITE_SCALE[50],
  success: SEMANTIC_STATUS_TOKENS.light.success,
  warning: SEMANTIC_STATUS_TOKENS.light.warning,
  destructive: SEMANTIC_STATUS_TOKENS.light.destructive,
  info: SEMANTIC_STATUS_TOKENS.light.info,
  themeColor: GRAPHITE_SCALE[50].hex,
};

const DARK_THEME_TOKENS: ThemeSemanticTokens = {
  background: { hex: "#1F1E1C", hsl: "40 5% 12%", oklch: "23.5% 0.004 85", cssVar: "--bg" },
  surface: { hex: "#292723", hsl: "40 8% 15%", oklch: "27.3% 0.008 85", cssVar: "--bg-surface" },
  surfaceElevated: { hex: "#302D28", hsl: "38 9% 17%", oklch: "29.9% 0.010 81", cssVar: "--bg-raised" },
  card: { hex: "#302D28", hsl: "38 9% 17%", oklch: "29.9% 0.010 81", cssVar: "--bg-raised" },
  border: { hex: "#46423B", hsl: "38 9% 25%", oklch: "38.1% 0.013 82", cssVar: "--border" },
  borderInteractive: { hex: "#797165", hsl: "36 9% 44%", oklch: "55.2% 0.021 78", cssVar: "--border-interactive" },
  textPrimary: { hex: "#F1EEE7", hsl: "42 26% 93%", oklch: "95.0% 0.010 87", cssVar: "--text" },
  textSecondary: { hex: "#BEB8AE", hsl: "37 11% 71%", oklch: "78.5% 0.016 81", cssVar: "--text-secondary" },
  textMuted: { hex: "#A39C90", hsl: "38 9% 60%", oklch: "69.5% 0.019 81", cssVar: "--text-muted" },
  accent: AGED_GOLD_TOKENS.primaryDark,
  accentHover: AGED_GOLD_TOKENS.primaryHoverDark,
  accentOrnament: AGED_GOLD_TOKENS.ornamentDark,
  accentTint: AGED_GOLD_TOKENS.tintDark,
  accentForeground: AGED_GOLD_TOKENS.primaryForegroundDark,
  success: SEMANTIC_STATUS_TOKENS.dark.success,
  warning: SEMANTIC_STATUS_TOKENS.dark.warning,
  destructive: SEMANTIC_STATUS_TOKENS.dark.destructive,
  info: SEMANTIC_STATUS_TOKENS.dark.info,
  themeColor: "#1F1E1C",
};

export const THEME_TOKENS: Record<Theme, ThemeSemanticTokens> = {
  light: WHITE_THEME_TOKENS,
  sepia: WHITE_THEME_TOKENS,
  dark: DARK_THEME_TOKENS,
};

export function getThemeTokens(theme: Theme): ThemeSemanticTokens {
  return THEME_TOKENS[theme];
}
