import { cn } from "@/lib/utils";
import { Theme, getTheme, setTheme as updateTheme } from "@/lib/themes";
import { useEffect, useState } from "react";
import { Sun, Moon, type LucideIcon } from "lucide-react";

export interface ThemeOption {
  id: "light" | "dark";
  icon: LucideIcon;
  label: string;
}

const themeOptions: ThemeOption[] = [
  { id: "light", icon: Sun, label: "White" },
  { id: "dark", icon: Moon, label: "Dark" },
];

export interface ThemeToggleProps {
  className?: string;
  fullWidth?: boolean;
  showLabels?: boolean;
  size?: "sm" | "md";
}

export default function ThemeToggle({
  className,
  fullWidth = true,
  showLabels = true,
  size = "md",
}: ThemeToggleProps = {}) {
  const [theme, setTheme] = useState<Theme>(() => getTheme());
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleThemeChange = (e: Event) => {
      const customEvent = e as CustomEvent<Theme>;
      setTheme(customEvent.detail || getTheme());
    };
    window.addEventListener("bv-theme-change", handleThemeChange);
    return () => window.removeEventListener("bv-theme-change", handleThemeChange);
  }, []);

  if (!mounted) return null;

  const normalizedTheme: "light" | "dark" = theme === "dark" ? "dark" : "light";

  const handleSelect = (selectedTheme: "light" | "dark") => {
    updateTheme(selectedTheme);
    setTheme(selectedTheme);
  };

  return (
    <div
      role="group"
      aria-label="Seletor de tema da página (White, Dark)"
      className={cn(
        "p-1 rounded-xl border shadow-xs transition-all duration-300 select-none",
        "bg-app-raised/80 border-border/80",
        fullWidth ? "grid grid-cols-2 gap-1.5 w-full" : "inline-flex items-center gap-1 w-fit",
        className
      )}
    >
      {themeOptions.map((option) => {
        const isActive = normalizedTheme === option.id;
        const Icon = option.icon;

        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => handleSelect(option.id)}
            data-testid={`theme-option-${option.id}`}
            aria-label={`Mudar para tema ${option.label}`}
            className={cn(
              "relative flex items-center justify-center gap-1.5 rounded-lg transition-all duration-200 cursor-pointer",
              size === "sm" ? "py-1.5 px-2 text-xs" : "py-2 px-2 text-xs",
              isActive
                ? option.id === "light"
                  ? "bg-graphite-50 text-graphite-900 shadow-xs border border-graphite-200 font-bold"
                  : "bg-graphite-900 text-stone-200 shadow-xs border border-graphite-700 font-bold"
                : "text-app-text-muted hover:text-app-text hover:bg-app-surface/60 border border-transparent"
            )}
          >
            <Icon
              className={cn(
                "shrink-0 transition-colors",
                size === "sm" ? "w-3 h-3" : "w-3.5 h-3.5",
                isActive
                  ? option.id === "light"
                    ? "text-graphite-900"
                    : "text-stone-200"
                  : "text-app-text-muted"
              )}
              strokeWidth={isActive ? 2.5 : 2}
            />
            {showLabels && (
              <span className="text-micro tracking-tight font-medium truncate">
                {option.label}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
