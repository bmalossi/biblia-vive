import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import BrandLogo, { type BrandLogoVariant } from "@/components/BrandLogo";

const EXPECTED_VARIANTS: Array<{
  variant: BrandLogoVariant;
  lightSrc: string;
  darkSrc: string;
  width: string;
  height: string;
}> = [
  {
    variant: "horizontal",
    lightSrc: "/brand/header-transparente-claro.svg",
    darkSrc: "/brand/header-transparente-escuro.svg",
    width: "1600",
    height: "480",
  },
  {
    variant: "symbol-compact",
    lightSrc: "/brand/simbolo-compacto-claro.svg",
    darkSrc: "/brand/simbolo-compacto-escuro.svg",
    width: "665",
    height: "720",
  },
  {
    variant: "symbol",
    lightSrc: "/brand/simbolo-claro.svg",
    darkSrc: "/brand/simbolo-escuro.svg",
    width: "1024",
    height: "1024",
  },
  {
    variant: "vertical",
    lightSrc: "/brand/vertical-claro.svg",
    darkSrc: "/brand/vertical-escuro.svg",
    width: "1000",
    height: "1000",
  },
];

describe("BrandLogo", () => {
  it.each(EXPECTED_VARIANTS)(
    "renderiza versões claro (dark:hidden) e escuro (hidden dark:block) para variante $variant",
    ({ variant, lightSrc, darkSrc, width, height }) => {
      render(<BrandLogo variant={variant} />);

      const imgs = screen.getAllByAltText("Bíblia Vive");
      expect(imgs).toHaveLength(2);

      const [lightImg, darkImg] = imgs;
      expect(lightImg).toHaveAttribute("src", lightSrc);
      expect(lightImg).toHaveAttribute("width", width);
      expect(lightImg).toHaveAttribute("height", height);
      expect(lightImg.className).toContain("dark:hidden");

      expect(darkImg).toHaveAttribute("src", darkSrc);
      expect(darkImg).toHaveAttribute("width", width);
      expect(darkImg).toHaveAttribute("height", height);
      expect(darkImg.className).toContain("hidden");
      expect(darkImg.className).toContain("dark:block");
    }
  );

  it("aplica alt vazio e aria-hidden quando decorative=true", () => {
    const { container } = render(<BrandLogo decorative />);
    const imgs = container.querySelectorAll("img");
    expect(imgs).toHaveLength(2);

    for (const img of imgs) {
      expect(img).toHaveAttribute("alt", "");
      expect(img).toHaveAttribute("aria-hidden", "true");
    }
  });
});
