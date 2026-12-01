import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ThemeToggle from "@/components/ThemeToggle";
import { getTheme, setTheme } from "@/lib/themes";

describe("Seletor de Tema (White e Dark — Graphite + Stone)", () => {
  beforeEach(() => {
    localStorage.clear();
    setTheme("light");
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("renderiza exclusivamente as 2 opções oficiais de tema (White e Dark)", () => {
    render(<ThemeToggle fullWidth />);

    const whiteBtn = screen.getByTestId("theme-option-light");
    const darkBtn = screen.getByTestId("theme-option-dark");

    expect(whiteBtn).toBeInTheDocument();
    expect(darkBtn).toBeInTheDocument();
    expect(screen.queryByTestId("theme-option-sepia")).toBeNull();

    expect(screen.getByText("White")).toBeInTheDocument();
    expect(screen.getByText("Dark")).toBeInTheDocument();
  });

  it("utiliza grid de 2 colunas (grid-cols-2) sem overflow", () => {
    const { container } = render(<ThemeToggle fullWidth />);
    const group = container.querySelector('[role="group"]');

    expect(group).toHaveClass("grid");
    expect(group).toHaveClass("grid-cols-2");
  });

  it("permite alternar entre Dark e White com tokens Graphite + Stone", () => {
    render(<ThemeToggle fullWidth />);

    const darkBtn = screen.getByTestId("theme-option-dark");
    fireEvent.click(darkBtn);

    expect(getTheme()).toBe("dark");
    expect(darkBtn).toHaveAttribute("aria-checked", "true");
    expect(darkBtn.className).toContain("text-stone-200");

    const whiteBtn = screen.getByTestId("theme-option-light");
    fireEvent.click(whiteBtn);

    expect(getTheme()).toBe("light");
    expect(whiteBtn).toHaveAttribute("aria-checked", "true");
    expect(whiteBtn.className).toContain("text-graphite-900");
  });
});
