"use client";

import React from "react";
import {
  ELEMENTAL_EXTRA_SYMBOLS,
  type ElementalThemeExtraKey,
} from "@/lib/asset-map";

interface ThemeIconicSymbolProps {
  entity: ElementalThemeExtraKey;
  color: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Renderiza o símbolo secundário icônico de cada Relíquia/Entidade EXCLUSIVAMENTE
 * quando existe um PNG oficial real em `public/` (`hasLocalPng === true`).
 * Quando o PNG ainda não existe, retorna null (zero desenhos SVG manuais e zero 404).
 */
export function ThemeIconicSymbol({
  entity,
  color,
  className,
  style,
}: ThemeIconicSymbolProps) {
  const meta = ELEMENTAL_EXTRA_SYMBOLS[entity];
  if (!meta.hasLocalPng) return null;

  return (
    <span
      aria-hidden="true"
      className={className}
      style={{
        display: "block",
        backgroundColor: color,
        maskImage: `url(${meta.pngPath})`,
        WebkitMaskImage: `url(${meta.pngPath})`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
        ...style,
      }}
    />
  );
}
