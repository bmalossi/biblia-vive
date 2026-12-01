import Header from "@/components/Header";
import BrandLogo from "@/components/BrandLogo";
import NotificationSoftAsk from "@/components/NotificationSoftAsk";
import HarpaPlayerBar from "@/components/HarpaPlayerBar";
import { getVersion } from "@/lib/themes";
import { Link, useLocation } from "react-router-dom";
import { ReactNode, useState, useEffect } from "react";
import { Home, Search, Bookmark } from "lucide-react";
import { cn } from "@/lib/utils";
import MemorialAppDownloadModal from "@/components/memorial/MemorialAppDownloadModal";
import { getMemorialAppConfig, DEFAULT_MEMORIAL_APP_CONFIG, type MemorialAppConfig } from "@/lib/appConfig";

interface LayoutProps {
  children: ReactNode;
  hideHeader?: boolean;
  hideMobileNav?: boolean;
  hideFooter?: boolean;
  isClausuraActive?: boolean;
  maxWidthClassName?: string;
  className?: string;
}

const mobileNav = [
  { icon: Home, label: "Início", to: "/" },
  { icon: Search, label: "Buscar", to: "/busca" },
  { icon: Bookmark, label: "Memorial", to: "/memorial" },
];

export default function Layout({
  children,
  hideHeader = false,
  hideMobileNav = false,
  hideFooter = false,
  isClausuraActive = false,
  maxWidthClassName = "max-w-7xl",
  className,
}: LayoutProps) {
  const location = useLocation();
  const version = getVersion();
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
  const [memorialAppConfig, setMemorialAppConfig] = useState<MemorialAppConfig>(DEFAULT_MEMORIAL_APP_CONFIG);

  useEffect(() => {
    const handleOpen = () => setIsDownloadModalOpen(true);
    window.addEventListener("bv-open-memorial-download", handleOpen);
    getMemorialAppConfig().then(setMemorialAppConfig);
    return () => window.removeEventListener("bv-open-memorial-download", handleOpen);
  }, []);

  return (
    <div className={cn("min-h-screen bg-app-bg text-app-text", className)}>
      {/* Atalho de acessibilidade para saltar navegação (WCAG 2.1 - 2.4.1 Bypass Blocks) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:bg-gold focus:text-black focus:font-medium focus:text-sm focus:rounded-md focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-black"
      >
        Pular para o conteúdo principal
      </a>
      <div
        className={cn(
          "transition-opacity",
          isClausuraActive
            ? "pointer-events-none opacity-0 duration-1000"
            : hideHeader
              ? "pointer-events-none opacity-0 duration-150"
              : "opacity-100 duration-0"
        )}
      >
        <Header />
      </div>
      <main className={`mx-auto w-full ${maxWidthClassName} px-4 md:px-6 md:pb-10 flex-grow ${hideHeader ? "pb-12 pt-3" : "pb-24 pt-[68px]"}`} id="main-content">
        {children}
      </main>

      {!hideHeader && !hideMobileNav && !hideFooter && (
        <footer
          className={cn(
            "mt-auto border-t border-border bg-app-surface py-12 pb-28 md:pb-12 text-center md:text-left transition-opacity",
            isClausuraActive
              ? "pointer-events-none opacity-0 duration-1000"
              : "opacity-100 duration-0"
          )}
        >
          <div className={`mx-auto w-full ${maxWidthClassName} px-4 md:px-6 grid gap-8 md:grid-cols-3`}>
            <div>
              <Link to="/" aria-label="Bíblia Vive - Início" className="inline-block mb-3">
                <BrandLogo
                  variant="horizontal"
                  className="h-9 sm:h-10 w-auto mx-auto md:mx-0"
                />
              </Link>
              <h3 className="sr-only">Bíblia Vive</h3>
              <p className="text-app-text-muted text-sm leading-relaxed max-w-xs mx-auto md:mx-0">
                Cultivando a permanência diária nas Escrituras por meio de uma experiência de leitura, estudo e reflexão centrada na Palavra.
              </p>
            </div>
            <div>
              <h4 className="text-app-text font-medium mb-3 uppercase tracking-wider text-xs">Acesso</h4>
              <ul className="space-y-0">
                <li><Link to="/artigos" className="inline-flex items-center min-h-[44px] py-1 text-sm leading-normal text-app-text-secondary hover:text-gold transition-colors">Artigos</Link></li>
                <li><Link to="/sobre" className="inline-flex items-center min-h-[44px] py-1 text-sm leading-normal text-app-text-secondary hover:text-gold transition-colors">Sobre Nós & Missão</Link></li>
                <li><Link to="/apoiar" className="inline-flex items-center min-h-[44px] py-1 text-sm leading-normal text-app-text-secondary hover:text-gold transition-colors">Apoiar o Projeto</Link></li>
                {memorialAppConfig.enabled && (
                  <li>
                    <button
                      type="button"
                      onClick={() => setIsDownloadModalOpen(true)}
                      className="inline-flex items-center min-h-[44px] py-1 p-0 bg-transparent border-0 text-sm leading-normal text-app-text-secondary hover:text-gold transition-colors cursor-pointer"
                    >
                      App Memorial (Mobile)
                    </button>
                  </li>
                )}
              </ul>
            </div>
            <div>
              <h4 className="text-app-text font-medium mb-3 uppercase tracking-wider text-xs">Páginas Legais</h4>
              <ul className="space-y-0">
                <li><Link to="/sobre" className="inline-flex items-center min-h-[44px] py-1 text-sm leading-normal text-app-text-secondary hover:text-gold transition-colors">Licenças de Tradução</Link></li>
                <li><Link to="/termos-de-uso" className="inline-flex items-center min-h-[44px] py-1 text-sm leading-normal text-app-text-secondary hover:text-gold transition-colors">Termos de Uso</Link></li>
              </ul>
            </div>
          </div>
          <div className="w-full max-w-6xl mx-auto px-4 md:px-6 mt-10 pt-4 border-t border-border/50 text-center">
            <span className="text-xs text-app-text-muted uppercase tracking-widest font-mono">Bíblia Vive © 2026</span>
          </div>
        </footer>
      )}

      <nav
        aria-label="Navegação móvel"
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 border-t border-border bg-app-surface transition-opacity md:hidden pt-2 pb-[env(safe-area-inset-bottom,0.5rem)]",
          isClausuraActive
            ? "pointer-events-none opacity-0 duration-1000"
            : hideMobileNav
              ? "pointer-events-none opacity-0 duration-150"
              : "opacity-100 duration-0"
        )}
      >
        <ul className="grid grid-cols-3 gap-1">
          {mobileNav.map((item) => {
            const target = typeof item.to === "function" ? item.to(version) : item.to;
            const isActive = target === "/" ? location.pathname === "/" : location.pathname.startsWith(target);
            const Icon = item.icon;
            return (
              <li key={item.label}>
                <Link
                  className={`flex flex-col items-center justify-center gap-1.5 transition-colors ${isActive ? "text-gold" : "text-app-text-muted"
                    }`}
                  to={target}
                >
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2 : 1.5} />
                  <span className="text-micro font-sans font-medium uppercase tracking-[0.05em]">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <HarpaPlayerBar />
      <NotificationSoftAsk />

      {/* Modal Global de Apresentação e Download do App Memorial */}
      <MemorialAppDownloadModal
        isOpen={isDownloadModalOpen}
        onClose={() => setIsDownloadModalOpen(false)}
        version={memorialAppConfig.version}
        apkUrl={memorialAppConfig.apkUrl}
      />
    </div>
  );
}