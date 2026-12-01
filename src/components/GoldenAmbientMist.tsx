import React, { memo } from "react";

/**
 * GoldenAmbientMist
 *
 * Renderiza o plano de fundo editorial contínuo da página de leitura,
 * usando exclusivamente a cor semântica de canvas do tema ativo (White / Dark).
 */
export const GoldenAmbientMist: React.FC = memo(function GoldenAmbientMist() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-app-bg transition-colors duration-300"
      aria-hidden="true"
    />
  );
});

export default GoldenAmbientMist;
