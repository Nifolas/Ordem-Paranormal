"use client";

import React from "react";
import { cn } from "@/lib/utils";

type BackgroundElement =
  | "sangue"
  | "morte"
  | "conhecimento"
  | "energia"
  | "medo";

interface SymbolPlacement {
  id: string;
  element: BackgroundElement;
  maskUrl: string;
  sizeCss: string;
  rotateDeg: number;
  positionStyle: React.CSSProperties;
  /** Opacidade base no tema escuro; escalada automaticamente no tema claro via --bg-sym-opacity-scale. */
  opacity: number;
  animClass: string;
  animDelay: string;
  /** Visibilidade responsiva: evita colisão em telas estreitas. */
  visibilityClass: string;
  /** Desativa drop-shadow no mobile para evitar borrão colorido. */
  desktopGlow?: boolean;
}

const ELEMENT_MASK_URLS: Record<BackgroundElement, string> = {
  sangue: "/symbols/geral/sangue.png",
  morte: "/symbols/geral/morte.png",
  conhecimento: "/symbols/geral/conhecimento.png",
  energia: "/symbols/geral/energia.png",
  medo: "/symbols/geral/medo.png",
};

const ELEMENT_GLOW: Record<BackgroundElement, string> = {
  conhecimento:
    "drop-shadow(0 0 14px rgba(250, 204, 21, 0.36)) drop-shadow(0 0 28px rgba(212, 160, 23, 0.18))",
  sangue:
    "drop-shadow(0 0 14px rgba(239, 68, 68, 0.36)) drop-shadow(0 0 28px rgba(200, 30, 30, 0.18))",
  energia:
    "drop-shadow(0 0 14px rgba(168, 85, 247, 0.38)) drop-shadow(0 0 28px rgba(147, 51, 234, 0.18))",
  morte: "drop-shadow(0 0 14px rgba(228, 228, 231, 0.2))",
  medo:
    "drop-shadow(0 0 14px rgba(103, 232, 249, 0.3)) drop-shadow(0 0 26px rgba(203, 213, 225, 0.16))",
};

/**
 * Composição estritamente sem colisões para todos os viewports:
 * - Mobile (< 768px): apenas 2 símbolos discretos (144px–160px) em cantos opostos afastados,
 *   deixando o centro 100% limpo atrás de títulos e cards.
 * - Tablet (768px–1023px): 4 símbolos contidos ancorados nas extremidades externas.
 * - Desktop (>= 1024px): 6 símbolos nas margens laterais externas usando clamp(), sem poluir
 *   a coluna central de leitura.
 */
const PARANORMAL_PLACEMENTS: SymbolPlacement[] = [
  // ===== MOBILE ONLY (< 768px): 2 cantos opostos afastados, zero colisão =====
  {
    id: "mob-conhecimento-tr",
    element: "conhecimento",
    maskUrl: ELEMENT_MASK_URLS.conhecimento,
    sizeCss: "152px",
    rotateDeg: 12,
    positionStyle: { top: "64px", right: "-48px" },
    opacity: 0.11,
    animClass: "",
    animDelay: "0s",
    visibilityClass: "block md:hidden",
    desktopGlow: false,
  },
  {
    id: "mob-medo-bl",
    element: "medo",
    maskUrl: ELEMENT_MASK_URLS.medo,
    sizeCss: "148px",
    rotateDeg: -10,
    positionStyle: { bottom: "48px", left: "-48px" },
    opacity: 0.1,
    animClass: "",
    animDelay: "0s",
    visibilityClass: "block md:hidden",
    desktopGlow: false,
  },

  // ===== TABLET & DESKTOP (>= 768px): 4 cantos externos bem afastados =====
  {
    id: "sym-morte-tl",
    element: "morte",
    maskUrl: ELEMENT_MASK_URLS.morte,
    sizeCss: "clamp(170px, 18vw, 290px)",
    rotateDeg: -16,
    positionStyle: { top: "24px", left: "-48px" },
    opacity: 0.16,
    animClass: "animate-paranormal-float-slow",
    animDelay: "0s",
    visibilityClass: "hidden md:block",
    desktopGlow: true,
  },
  {
    id: "sym-conhecimento-tr",
    element: "conhecimento",
    maskUrl: ELEMENT_MASK_URLS.conhecimento,
    sizeCss: "clamp(180px, 19vw, 300px)",
    rotateDeg: 14,
    positionStyle: { top: "28px", right: "-48px" },
    opacity: 0.18,
    animClass: "animate-paranormal-float-med",
    animDelay: "-6s",
    visibilityClass: "hidden md:block",
    desktopGlow: true,
  },
  {
    id: "sym-medo-bl",
    element: "medo",
    maskUrl: ELEMENT_MASK_URLS.medo,
    sizeCss: "clamp(180px, 19vw, 300px)",
    rotateDeg: 11,
    positionStyle: { bottom: "16px", left: "-48px" },
    opacity: 0.16,
    animClass: "animate-paranormal-float-med",
    animDelay: "-4s",
    visibilityClass: "hidden md:block",
    desktopGlow: true,
  },
  {
    id: "sym-sangue-br",
    element: "sangue",
    maskUrl: ELEMENT_MASK_URLS.sangue,
    sizeCss: "clamp(170px, 18vw, 285px)",
    rotateDeg: -14,
    positionStyle: { bottom: "16px", right: "-48px" },
    opacity: 0.17,
    animClass: "animate-paranormal-float-slow",
    animDelay: "-19s",
    visibilityClass: "hidden md:block",
    desktopGlow: true,
  },

  // ===== DESKTOP WIDE (>= 1280px): 2 laterais médias sem invadir o centro =====
  {
    id: "sym-sangue-ml",
    element: "sangue",
    maskUrl: ELEMENT_MASK_URLS.sangue,
    sizeCss: "clamp(180px, 14vw, 240px)",
    rotateDeg: 16,
    positionStyle: { top: "42%", left: "-56px" },
    opacity: 0.15,
    animClass: "animate-paranormal-float-alt",
    animDelay: "-11s",
    visibilityClass: "hidden xl:block",
    desktopGlow: true,
  },
  {
    id: "sym-energia-mr",
    element: "energia",
    maskUrl: ELEMENT_MASK_URLS.energia,
    sizeCss: "clamp(180px, 14vw, 240px)",
    rotateDeg: -18,
    positionStyle: { top: "42%", right: "-56px" },
    opacity: 0.16,
    animClass: "animate-paranormal-float-slow",
    animDelay: "-15s",
    visibilityClass: "hidden xl:block",
    desktopGlow: true,
  },
];

export function ParanormalBackground() {
  return (
    <div
      aria-hidden="true"
      className="vera-background-symbols fixed inset-0 w-full h-[100lvh] z-0 overflow-hidden pointer-events-none select-none vera-no-print"
    >
      {PARANORMAL_PLACEMENTS.map((item) => (
        <div
          key={item.id}
          style={{
            ...item.positionStyle,
            width: item.sizeCss,
            height: item.sizeCss,
            animationDelay: item.animDelay,
            filter: item.desktopGlow ? ELEMENT_GLOW[item.element] : undefined,
          }}
          className={cn(
            "absolute aspect-square max-w-none",
            item.visibilityClass,
            item.animClass
          )}
        >
          <span
            className="block h-full w-full aspect-square"
            style={{
              transform: `rotate(${item.rotateDeg}deg)`,
              backgroundColor: `var(--bg-sym-${item.element})`,
              opacity: `calc(${item.opacity} * var(--bg-sym-opacity-scale))`,
              maskImage: `url(${item.maskUrl})`,
              WebkitMaskImage: `url(${item.maskUrl})`,
              maskSize: "contain",
              WebkitMaskSize: "contain",
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
              maskPosition: "center",
              WebkitMaskPosition: "center",
            }}
          />
        </div>
      ))}

      {/* Vinheta radial central suave para garantir legibilidade cristalina dos textos */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 68% 68% at 50% 42%, color-mix(in srgb, var(--bg-base) 56%, transparent) 0%, transparent 100%)",
        }}
      />
    </div>
  );
}
