"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { cn } from "@/lib/utils";

/**
 * Alfabeto geométrico curado (A–Z) inspirado nos Sigilos de Conhecimento.
 * Mantém traço fino angular em viewBox 16x18 para encaixar na altura de 1em sem layout shift.
 */
const SIGIL_GLYPH_PATHS: Record<string, string> = {
  A: "M8 2 L13 15 M8 2 L3 15 M4.5 10.5 L11.5 10.5 M8 2 L8 7",
  B: "M4 2 L4 16 M4 2 L11 5.5 L4 9 L12 12.5 L4 16",
  C: "M12 3 L4 9 L12 15 M7 9 L12 9",
  D: "M4 2 L4 16 M4 2 L12 9 L4 16 M7 6 L7 12",
  E: "M12 2 L4 2 L4 16 L12 16 M4 9 L11 9 M8 5 L8 13",
  F: "M12 2 L4 2 L4 16 M4 9 L11 9 M8 2 L8 6",
  G: "M12 3 L4 9 L12 15 L12 9 L8 9",
  H: "M4 2 L4 16 M12 2 L12 16 M4 9 L12 9 M8 5 L8 13",
  I: "M8 2 L8 16 M5 2 L11 2 M5 16 L11 16 M6 9 L10 9",
  J: "M11 2 L11 13 L6 16 L3 12 M7 2 L13 2",
  K: "M4 2 L4 16 M12 2 L4 9 L12 16 M8 9 L13 9",
  L: "M4 2 L4 16 L12 16 M4 11 L9 16",
  M: "M3 16 L3 3 L8 10 L13 3 L13 16 M8 10 L8 16",
  N: "M4 16 L4 2 L12 16 L12 2 M4 9 L12 9",
  O: "M8 2 L13 9 L8 16 L3 9 Z M8 6 L8 12",
  P: "M4 16 L4 2 L12 6 L4 10 M8 4 L8 8",
  Q: "M8 2 L13 9 L8 16 L3 9 Z M9 11 L13 16",
  R: "M4 16 L4 2 L12 6 L4 10 L12 16",
  S: "M12 3 L4 6 L12 12 L4 15 M8 5 L8 13",
  T: "M3 3 L13 3 M8 3 L8 16 M5 8 L11 8",
  U: "M4 2 L4 12 L8 16 L12 12 L12 2 M8 9 L8 16",
  V: "M3 2 L8 16 L13 2 M5.5 7 L10.5 7",
  W: "M2 2 L5 16 L8 7 L11 16 L14 2",
  X: "M3 2 L13 16 M13 2 L3 16 M8 2 L8 16",
  Y: "M3 2 L8 9 L13 2 M8 9 L8 16 M5 12 L11 12",
  Z: "M3 3 L13 3 L3 15 L13 15 M5 9 L11 9",
};

function normalizeLetter(ch: string): string | null {
  const base = ch
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
  return SIGIL_GLYPH_PATHS[base] ? base : null;
}

interface SigilTextProps {
  text: string;
  className?: string;
}

/**
 * Marca registrada exclusiva do tema Conhecimento:
 * Pisca 1 letra alfabética por vez transformando-a brevemente no Sigilo dourado
 * correspondente, com largura preservada (zero layout shift).
 * Em todos os outros temas ou com animações desligadas, renderiza texto puro sem overhead.
 */
export function SigilText({ text, className }: SigilTextProps) {
  const { theme, bgAnimations } = useTheme();
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const enabled = theme === "conhecimento" && bgAnimations && !reducedMotion;

  const chars = useMemo(() => Array.from(text), [text]);
  const letterIndices = useMemo(() => {
    const out: number[] = [];
    chars.forEach((ch, idx) => {
      if (normalizeLetter(ch)) out.push(idx);
    });
    return out;
  }, [chars]);

  useEffect(() => {
    if (!enabled || letterIndices.length === 0) {
      setActiveIdx(null);
      return;
    }

    let cancelled = false;
    let cycleTimer: number | undefined;
    let revertTimer: number | undefined;
    let lastPicked = -1;

    const scheduleNext = () => {
      const waitMs = 1800 + Math.floor(Math.random() * 1700); // 1.8s a 3.5s
      cycleTimer = window.setTimeout(() => {
        if (cancelled) return;
        let pick =
          letterIndices[Math.floor(Math.random() * letterIndices.length)];
        if (letterIndices.length > 1 && pick === lastPicked) {
          pick =
            letterIndices[
              (letterIndices.indexOf(pick) + 1) % letterIndices.length
            ];
        }
        lastPicked = pick;
        setActiveIdx(pick);

        const holdMs = 380 + Math.floor(Math.random() * 240); // 380ms a 620ms
        revertTimer = window.setTimeout(() => {
          if (cancelled) return;
          setActiveIdx(null);
          scheduleNext();
        }, holdMs);
      }, waitMs);
    };

    scheduleNext();

    return () => {
      cancelled = true;
      if (cycleTimer !== undefined) window.clearTimeout(cycleTimer);
      if (revertTimer !== undefined) window.clearTimeout(revertTimer);
    };
  }, [enabled, letterIndices]);

  if (!enabled) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={cn("inline", className)} aria-label={text}>
      {chars.map((ch, idx) => {
        const letterKey = idx === activeIdx ? normalizeLetter(ch) : null;
        if (!letterKey) {
          return <React.Fragment key={idx}>{ch}</React.Fragment>;
        }
        const path = SIGIL_GLYPH_PATHS[letterKey];
        return (
          <span
            key={idx}
            className="relative inline-block align-baseline"
          >
            {/* Letra original invisível preserva a largura exata (zero layout shift) */}
            <span className="invisible" aria-hidden="true">
              {ch}
            </span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex items-center justify-center text-[#FACC15] drop-shadow-[0_0_6px_rgba(250,204,21,0.6)]"
            >
              <svg
                viewBox="0 0 16 18"
                className="h-[0.95em] w-[0.95em]"
                fill="none"
              >
                <path
                  d={path}
                  stroke="currentColor"
                  strokeWidth="1.65"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </span>
        );
      })}
    </span>
  );
}
