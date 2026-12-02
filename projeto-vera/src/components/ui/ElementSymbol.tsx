"use client";

import { useState } from "react";
import { ShieldAlert } from "lucide-react";
import type { ParanormalElement } from "@/types/ordem";
import { ELEMENT_VISUALS } from "@/lib/ui-icons";
import {
  getGeneralSymbol,
  getRitualImage,
  type GeneralSymbolName,
  type SymbolThemeVariant,
} from "@/lib/asset-map";
import { cn } from "@/lib/utils";

const ELEMENT_SYMBOLS: Partial<Record<ParanormalElement, GeneralSymbolName>> = {
  Sangue: "sangue",
  Morte: "morte",
  Conhecimento: "conhecimento",
  Energia: "energia",
  Medo: "medo",
};

export function GeneralSymbol({
  name,
  className,
  variant = "theme",
  alt,
  onError,
}: {
  name: GeneralSymbolName;
  className?: string;
  variant?: "theme" | SymbolThemeVariant;
  alt?: string;
  onError?: () => void;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  const label = alt ?? `Símbolo de ${name.replaceAll("-", " ")}`;
  const image = (theme: SymbolThemeVariant) => (
    <img
      src={getGeneralSymbol(name, theme)}
      alt={label}
      onError={() => {
        setFailed(true);
        onError?.();
      }}
      draggable={false}
      className={cn(
        "absolute inset-0 h-full w-full object-contain",
        variant === "theme"
          ? theme === "dark"
            ? "vera-theme-dark-image"
            : "vera-theme-light-image"
          : "block"
      )}
      style={variant !== "theme" && variant !== theme ? { display: "none" } : undefined}
    />
  );

  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      {image("dark")}
      {image("light")}
    </span>
  );
}

export function ElementSymbol({
  element,
  className,
  iconClassName,
  colored = false,
}: {
  element: ParanormalElement;
  className?: string;
  iconClassName?: string;
  colored?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const symbol = ELEMENT_SYMBOLS[element];
  const Icon = ELEMENT_VISUALS[element].icon;

  if (colored) {
    if (symbol) {
      const src = getGeneralSymbol(symbol, "dark");
      return (
        <span
          role="img"
          aria-label={`Símbolo de ${element}`}
          className={cn(
            "inline-block shrink-0 vera-element-mask",
            `vera-element-mask-${symbol}`,
            className
          )}
          style={{
            maskImage: `url(${src})`,
            WebkitMaskImage: `url(${src})`,
            maskSize: "contain",
            WebkitMaskSize: "contain",
            maskRepeat: "no-repeat",
            WebkitMaskRepeat: "no-repeat",
            maskPosition: "center",
            WebkitMaskPosition: "center",
          }}
        />
      );
    }

    return (
      <span
        className={cn("inline-flex shrink-0 items-center justify-center", className)}
        aria-label={element}
      >
        <ShieldAlert
          aria-hidden="true"
          className={cn("h-[80%] w-[80%] text-slate-400", iconClassName)}
        />
      </span>
    );
  }

  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center", className)}>
      {symbol && !failed ? (
        <GeneralSymbol
          name={symbol}
          alt={`Símbolo de ${element}`}
          className="h-full w-full"
          onError={() => setFailed(true)}
        />
      ) : (
        <Icon aria-hidden="true" className={cn("h-1/2 w-1/2", iconClassName)} />
      )}
    </span>
  );
}

/**
 * Marca d'água translúcida do símbolo oficial do Elemento (colorida via CSS mask-image
 * preservando 100% da transparência dos PNGs de public/symbols/geral/).
 */
export function ElementWatermark({
  element,
  className,
}: {
  element: ParanormalElement;
  className?: string;
}) {
  const symbol = ELEMENT_SYMBOLS[element];
  if (!symbol) return null;
  const src = getGeneralSymbol(symbol, "dark");

  return (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none select-none inline-block vera-element-mask",
        `vera-element-mask-${symbol}`,
        className
      )}
      style={{
        maskImage: `url(${src})`,
        WebkitMaskImage: `url(${src})`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
      }}
    />
  );
}

export function ThemedRitualSymbol({
  ritual,
  className,
}: {
  ritual: { id?: string; name: string; element: ParanormalElement };
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const darkImage = getRitualImage(ritual, "dark");
  const lightImage = getRitualImage(ritual, "light");
  if (!darkImage || failed) {
    return (
      <ElementSymbol
        element={ritual.element}
        colored
        className={cn("opacity-55", className)}
      />
    );
  }

  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <img
        src={darkImage}
        alt={`Símbolo do ritual ${ritual.name}`}
        onError={() => setFailed(true)}
        className="vera-theme-dark-image absolute inset-0 h-full w-full object-contain"
      />
      <img
        src={lightImage ?? darkImage}
        alt=""
        aria-hidden="true"
        onError={() => setFailed(true)}
        className="vera-theme-light-image absolute inset-0 h-full w-full object-contain"
      />
    </span>
  );
}
