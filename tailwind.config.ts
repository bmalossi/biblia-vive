import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        serif: ["var(--font-serif)"],
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
      },
      fontSize: {
        micro: ["0.625rem", { lineHeight: "0.875rem", letterSpacing: "0.05em" }],
      },
      colors: {
        border: "hsl(var(--border))",
        "border-interactive": "hsl(var(--border-interactive))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        app: {
          bg: "hsl(var(--bg))",
          surface: "hsl(var(--bg-surface))",
          raised: "hsl(var(--bg-raised))",
          hover: "hsl(var(--bg-hover))",
          text: "hsl(var(--text))",
          "text-secondary": "hsl(var(--text-secondary))",
          "text-muted": "hsl(var(--text-muted))",
        },
        graphite: {
          50: "hsl(var(--graphite-50))",
          100: "hsl(var(--graphite-100))",
          200: "hsl(var(--graphite-200))",
          300: "hsl(var(--graphite-300))",
          400: "hsl(var(--graphite-400))",
          500: "hsl(var(--graphite-500))",
          600: "hsl(var(--graphite-600))",
          700: "hsl(var(--graphite-700))",
          800: "hsl(var(--graphite-800))",
          900: "hsl(var(--graphite-900))",
        },
        stone: {
          50: "hsl(var(--stone-50))",
          100: "hsl(var(--stone-100))",
          200: "hsl(var(--stone-200))",
          300: "hsl(var(--stone-300))",
          400: "hsl(var(--stone-400))",
          500: "hsl(var(--stone-500))",
          600: "hsl(var(--stone-600))",
          700: "hsl(var(--stone-700))",
          800: "hsl(var(--stone-800))",
          900: "hsl(var(--stone-900))",
        },
        gold: {
          DEFAULT: "hsl(var(--gold))",
          hover: "hsl(var(--gold-hover))",
          ornament: "hsl(var(--gold-ornament))",
          bg: "hsl(var(--gold-bg))",
          foreground: "hsl(var(--gold-foreground))",
        },
        memorial: {
          revelation: "hsl(var(--memorial-revelation))",
          prayer: "hsl(var(--memorial-prayer))",
          testimony: "hsl(var(--memorial-testimony))",
          altar: "hsl(var(--memorial-altar))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          hover: "hsl(var(--primary-hover))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          bg: "hsl(var(--toast-success-bg))",
          fg: "hsl(var(--toast-success-fg))",
        },
        warning: "hsl(var(--warning))",
        info: "hsl(var(--info))",
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        sweep: {
          "0%": { transform: "translateX(-110%)" },
          "100%": { transform: "translateX(200%)" },
        },
        "shimmer-pulse": {
          "0%, 100%": { opacity: "0.3", filter: "brightness(1)" },
          "50%": { opacity: "0.8", filter: "brightness(1.3)" },
        },
        "scale-in": {
          "0%": { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "pulse-aura": {
          "0%, 100%": {
            boxShadow: "0 1px 3px 0 hsl(var(--ring) / 0.12)",
            borderColor: "hsl(var(--ring) / 0.35)",
          },
          "50%": {
            boxShadow: "0 2px 8px 0 hsl(var(--ring) / 0.22)",
            borderColor: "hsl(var(--ring) / 0.65)",
          },
        },
        "notebook-remind": {
          "0%, 100%": {
            transform: "scale(1)",
            boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
          },
          "25%, 75%": {
            transform: "scale(1.06)",
            borderColor: "hsl(var(--ring) / 0.8)",
            color: "hsl(var(--foreground))",
            boxShadow: "0 4px 12px 0 hsl(var(--ring) / 0.2)",
          },
          "50%": {
            transform: "scale(1)",
            boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        sweep: "sweep 1.6s cubic-bezier(0.4, 0, 0.2, 1) forwards",
        "sweep-infinite": "sweep 2s cubic-bezier(0.4, 0, 0.2, 1) infinite",
        "pulse-aura": "pulse-aura 2.2s ease-in-out infinite",
        "shimmer-pulse": "shimmer-pulse 2s infinite ease-in-out",
        "scale-in": "scale-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "notebook-remind": "notebook-remind 1.5s ease-in-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;
