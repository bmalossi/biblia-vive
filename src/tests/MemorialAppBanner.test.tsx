import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import MemorialAppBanner from "@/components/memorial/MemorialAppBanner";

describe("MemorialAppBanner Component", () => {
  it("renders the 'home' variant with pastoral title and calls onOpenDownloadModal on click", () => {
    const onOpen = vi.fn();
    render(<MemorialAppBanner variant="home" onOpenDownloadModal={onOpen} />);

    // Título pastoral canônico
    expect(
      screen.getByText(/Antigamente, erguiam-se pedras para não esquecer/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Hoje, você pode guardar cada marco de fé nas mãos/i)
    ).toBeInTheDocument();

    // Verificação estrita de governança
    expect(document.body.textContent?.toLowerCase()).not.toContain("altar");

    const ctaButton = screen.getByRole("button", { name: /conhecer e baixar o app/i });
    expect(ctaButton).toBeInTheDocument();

    fireEvent.click(ctaButton);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("renders the 'sidebar' variant with compact pastoral styling", () => {
    const onOpen = vi.fn();
    render(<MemorialAppBanner variant="sidebar" onOpenDownloadModal={onOpen} />);

    expect(screen.getByText(/App Memorial/i)).toBeInTheDocument();
    expect(screen.getByText(/Guarde seus marcos de fé no celular/i)).toBeInTheDocument();

    const button = screen.getByRole("button", { name: /baixar app/i });
    fireEvent.click(button);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("does not render when enabled is false", () => {
    const onOpen = vi.fn();
    const { container } = render(
      <MemorialAppBanner variant="home" enabled={false} onOpenDownloadModal={onOpen} />
    );

    expect(container).toBeEmptyDOMElement();
  });
});
