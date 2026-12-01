import { cn } from "@/lib/utils";

export type BrandLogoVariant = "horizontal" | "symbol" | "symbol-compact" | "vertical";

interface BrandLogoAssetPair {
  readonly lightSrc: string;
  readonly darkSrc: string;
  readonly width: number;
  readonly height: number;
}

const BRAND_ASSETS: Record<BrandLogoVariant, BrandLogoAssetPair> = {
  horizontal: {
    lightSrc: "/brand/header-transparente-claro.svg",
    darkSrc: "/brand/header-transparente-escuro.svg",
    width: 1600,
    height: 480,
  },
  "symbol-compact": {
    lightSrc: "/brand/simbolo-compacto-claro.svg",
    darkSrc: "/brand/simbolo-compacto-escuro.svg",
    width: 665,
    height: 720,
  },
  symbol: {
    lightSrc: "/brand/simbolo-claro.svg",
    darkSrc: "/brand/simbolo-escuro.svg",
    width: 1024,
    height: 1024,
  },
  vertical: {
    lightSrc: "/brand/vertical-claro.svg",
    darkSrc: "/brand/vertical-escuro.svg",
    width: 1000,
    height: 1000,
  },
};

export interface BrandLogoProps {
  variant?: BrandLogoVariant;
  className?: string;
  alt?: string;
  decorative?: boolean;
}

/**
 * Renderiza o logotipo oficial Bíblia Vive adaptando-se automaticamente ao tema ativo
 * (Grafite monocromático no modo White; Aged Gold + Marfim no modo Dark).
 */
export default function BrandLogo({
  variant = "horizontal",
  className,
  alt = "Bíblia Vive",
  decorative = false,
}: BrandLogoProps) {
  const asset = BRAND_ASSETS[variant];
  const resolvedAlt = decorative ? "" : alt;

  return (
    <>
      <img
        src={asset.lightSrc}
        alt={resolvedAlt}
        width={asset.width}
        height={asset.height}
        aria-hidden={decorative || undefined}
        decoding="async"
        className={cn("w-auto shrink-0 select-none object-contain dark:hidden", className)}
      />
      <img
        src={asset.darkSrc}
        alt={resolvedAlt}
        width={asset.width}
        height={asset.height}
        aria-hidden={decorative || undefined}
        decoding="async"
        className={cn("hidden w-auto shrink-0 select-none object-contain dark:block", className)}
      />
    </>
  );
}
