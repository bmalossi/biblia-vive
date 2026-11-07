import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MemorialAppDownloadModal from "@/components/memorial/MemorialAppDownloadModal";

describe("MemorialAppDownloadModal", () => {
  it("renders the modal when open with theological/pastoral fidelity", () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <MemorialAppDownloadModal
          isOpen={true}
          onClose={onClose}
          version="1.0.0"
          apkUrl="/downloads/memorial.apk"
        />
      </MemoryRouter>
    );

    // Título pastoral aprovado
    expect(screen.getByText(/Antigamente, erguiam-se pedras para não esquecer/i)).toBeInTheDocument();
    expect(screen.getByText(/Hoje, você pode guardar cada marco de fé nas mãos/i)).toBeInTheDocument();

    // Verificação estrita de governança: termo "altar" NÃO pode ser usado como metáfora para registro
    const modalContent = screen.getByRole("dialog").textContent || "";
    expect(modalContent.toLowerCase()).not.toContain("altar");

    // Menção bíblica obrigatória
    expect(modalContent).toMatch(/Deuteronômio 6:12|Josué 4|1 Samuel 7:12/);

    // Botão de download com a versão para Android/Desktop
    const downloadButton = screen.getByRole("link", { name: /baixar aplicativo/i });
    expect(downloadButton).toBeInTheDocument();
    expect(downloadButton).toHaveAttribute("href", "/downloads/memorial.apk");
    expect(screen.getByText(/v1\.0\.0/i)).toBeInTheDocument();
  });

  it("calls onClose when the close button or backdrop is clicked", () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <MemorialAppDownloadModal
          isOpen={true}
          onClose={onClose}
          version="1.0.0"
          apkUrl="/downloads/memorial.apk"
        />
      </MemoryRouter>
    );

    const closeBtn = screen.getByRole("button", { name: /fechar modal/i });
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("displays iOS 'Em breve' note and web memorial link with SPA navigation when platform is iOS", () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <MemorialAppDownloadModal
          isOpen={true}
          onClose={onClose}
          version="1.0.0"
          apkUrl="/downloads/memorial.apk"
          forcedPlatform="ios"
        />
      </MemoryRouter>
    );

    expect(screen.getByText(/Em breve na App Store/i)).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /usar o meu memorial web/i });
    expect(link).toBeInTheDocument();
    expect(link).toHaveAttribute("href", "/memorial");

    fireEvent.click(link);
    expect(onClose).toHaveBeenCalled();
  });

  it("controls accordion state with aria-expanded and aria-controls on Android", () => {
    render(
      <MemoryRouter>
        <MemorialAppDownloadModal
          isOpen={true}
          onClose={vi.fn()}
          version="1.0.0"
          apkUrl="/downloads/memorial.apk"
          forcedPlatform="android"
        />
      </MemoryRouter>
    );

    const trigger = screen.getByRole("button", {
      name: /como instalar o apk com segurança no seu android/i,
    });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAttribute("aria-controls", "android-apk-instructions");

    // Abrir o acordeão
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region")).toHaveAttribute("id", "android-apk-instructions");
  });
});
