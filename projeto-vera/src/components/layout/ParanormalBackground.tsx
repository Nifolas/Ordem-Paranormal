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
  sizePx: number;
  rotateDeg: number;
  positionStyle: React.CSSProperties;
  /** Opacidade base no tema escuro (0.16 a 0.24); escalada automaticamente no tema claro. */
  opacity: number;
  animClass: string;
  animDelay: string;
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
    "drop-shadow(0 0 14px rgba(250, 204, 21, 0.42)) drop-shadow(0 0 32px rgba(212, 160, 23, 0.22))",
  sangue:
    "drop-shadow(0 0 14px rgba(239, 68, 68, 0.42)) drop-shadow(0 0 32px rgba(200, 30, 30, 0.22))",
  energia:
    "drop-shadow(0 0 14px rgba(168, 85, 247, 0.45)) drop-shadow(0 0 32px rgba(147, 51, 234, 0.22))",
  morte: "drop-shadow(0 0 14px rgba(228, 228, 231, 0.22))",
  medo:
    "drop-shadow(0 0 14px rgba(103, 232, 249, 0.35)) drop-shadow(0 0 30px rgba(203, 213, 225, 0.18))",
};

/**
 * Distribuição determinística e equilibrada dos 5 elementos de Ordem Paranormal
 * pelas bordas e cantos da tela usando CSS mask-image sobre os PNGs transparentes
 * de `public/symbols/geral/`.
 */
const PARANORMAL_PLACEMENTS: SymbolPlacement[] = [
  {
    id: "sym-morte-tl",
    element: "morte",
    maskUrl: ELEMENT_MASK_URLS.morte,
    sizePx: 350,
    rotateDeg: -18,
    positionStyle: { top: "-3%", left: "-3%" },
    opacity: 0.2,
    animClass: "animate-paranormal-float-slow",
    animDelay: "0s",
  },
  {
    id: "sym-conhecimento-tr",
    element: "conhecimento",
    maskUrl: ELEMENT_MASK_URLS.conhecimento,
    sizePx: 380,
    rotateDeg: 14,
    positionStyle: { top: "2%", right: "-3%" },
    opacity: 0.22,
    animClass: "animate-paranormal-float-med",
    animDelay: "-6s",
  },
  {
    id: "sym-sangue-ml",
    element: "sangue",
    maskUrl: ELEMENT_MASK_URLS.sangue,
    sizePx: 300,
    rotateDeg: 18,
    positionStyle: { top: "36%", left: "-2%" },
    opacity: 0.21,
    animClass: "animate-paranormal-float-alt",
    animDelay: "-11s",
  },
  {
    id: "sym-energia-mr",
    element: "energia",
    maskUrl: ELEMENT_MASK_URLS.energia,
    sizePx: 330,
    rotateDeg: -20,
    positionStyle: { top: "41%", right: "-2%" },
    opacity: 0.22,
    animClass: "animate-paranormal-float-slow",
    animDelay: "-15s",
  },
  {
    id: "sym-medo-bl",
    element: "medo",
    maskUrl: ELEMENT_MASK_URLS.medo,
    sizePx: 380,
    rotateDeg: 11,
    positionStyle: { bottom: "-5%", left: "1%" },
    opacity: 0.19,
    animClass: "animate-paranormal-float-med",
    animDelay: "-4s",
  },
  {
    id: "sym-sangue-br",
    element: "sangue",
    maskUrl: ELEMENT_MASK_URLS.sangue,
    sizePx: 340,
    rotateDeg: -15,
    positionStyle: { bottom: "-4%", right: "1%" },
    opacity: 0.2,
    animClass: "animate-paranormal-float-slow",
    animDelay: "-19s",
  },
  {
    id: "sym-conhecimento-tc",
    element: "conhecimento",
    maskUrl: ELEMENT_MASK_URLS.conhecimento,
    sizePx: 220,
    rotateDeg: -12,
    positionStyle: { top: "8%", left: "24%" },
    opacity: 0.17,
    animClass: "animate-paranormal-float-alt",
    animDelay: "-9s",
  },
  {
    id: "sym-morte-bc",
    element: "morte",
    maskUrl: ELEMENT_MASK_URLS.morte,
    sizePx: 240,
    rotateDeg: 19,
    positionStyle: { bottom: "6%", right: "26%" },
    opacity: 0.17,
    animClass: "animate-paranormal-float-med",
    animDelay: "-13s",
  },
  {
    id: "sym-energia-bl2",
    element: "energia",
    maskUrl: ELEMENT_MASK_URLS.energia,
    sizePx: 215,
    rotateDeg: 22,
    positionStyle: { top: "67%", left: "19%" },
    opacity: 0.16,
    animClass: "animate-paranormal-float-alt",
    animDelay: "-22s",
  },
];

export function ParanormalBackground() {
  return (
    <div
      aria-hidden="true"
      className="vera-background-symbols fixed inset-0 z-0 overflow-hidden pointer-events-none select-none vera-no-print"
    >
      {PARANORMAL_PLACEMENTS.map((item) => (
        <div
          key={item.id}
          style={{
            ...item.positionStyle,
            width: `${item.sizePx}px`,
            height: `${item.sizePx}px`,
            animationDelay: item.animDelay,
            filter: ELEMENT_GLOW[item.element],
          }}
          className={cn("absolute", item.animClass)}
        >
          <span
            className="block h-full w-full blur-[0.3px]"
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

    </div>
  );
}
