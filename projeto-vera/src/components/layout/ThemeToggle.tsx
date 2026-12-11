"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Moon, Sparkles, Sun } from "lucide-react";
import {
  useTheme,
  VERA_THEMES,
  type VeraThemeId,
} from "@/components/providers/ThemeProvider";
import { ElementSymbol } from "@/components/ui/ElementSymbol";
import { cn } from "@/lib/utils";

export function ThemeToggle() {
  const { theme, setTheme, bgAnimations, toggleBgAnimations, currentMeta } =
    useTheme();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{
    top: number;
    right: number;
    isMobile: boolean;
  } | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const vw = window.innerWidth;
      const isMobile = vw < 640;
      const menuWidth = 256;
      const rawRight = Math.max(12, vw - rect.right);
      const safeRight = Math.min(rawRight, Math.max(12, vw - menuWidth - 12));
      setPos({
        top: rect.bottom + 6,
        right: safeRight,
        isMobile,
      });
    };

    updatePosition();

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current?.contains(target) ||
        triggerRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelect = (next: VeraThemeId) => {
    setTheme(next);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        title={`Tema atual: ${currentMeta.label}`}
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-[3px] border px-2.5 text-xs font-medium transition-colors",
          open
            ? "border-[#ECECEF] bg-[#1B1B21] text-[#ECECEF]"
            : "border-[#292932] bg-[#141418] text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF]"
        )}
      >
        {currentMeta.element ? (
          <ElementSymbol
            element={currentMeta.element}
            colored
            className="h-3.5 w-3.5 shrink-0"
          />
        ) : theme === "claro" ? (
          <Sun className="h-3.5 w-3.5 shrink-0 text-amber-500" strokeWidth={1.75} />
        ) : (
          <Moon className="h-3.5 w-3.5 shrink-0 text-[#9A9AA6]" strokeWidth={1.75} />
        )}
        <span className="hidden lg:inline text-[#ECECEF]">
          {currentMeta.shortLabel}
        </span>
        <ChevronDown
          className={cn(
            "h-3 w-3 text-[#6E6E7A] transition-transform",
            open && "rotate-180"
          )}
          strokeWidth={1.5}
        />
      </button>

      {open &&
        pos &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            {pos.isMobile && (
              <div
                aria-hidden="true"
                onClick={() => setOpen(false)}
                className="fixed inset-0 z-[85] bg-black/45"
              />
            )}
            <div
              ref={menuRef}
              role="menu"
              style={
                pos.isMobile
                  ? undefined
                  : {
                      position: "fixed",
                      top: `${pos.top}px`,
                      right: `${pos.right}px`,
                    }
              }
              className={cn(
                "rounded-[3px] border border-[#292932] bg-[#141418] p-1.5 shadow-2xl shadow-black/60",
                pos.isMobile
                  ? "fixed inset-x-3 top-[60px] z-[90] w-auto max-w-[calc(100vw-24px)] max-h-[calc(100dvh-76px)] overflow-y-auto overscroll-contain"
                  : "z-[100] w-64 max-h-[calc(100dvh-76px)] overflow-y-auto"
              )}
            >
            <div className="border-b border-[#292932] px-2.5 py-1.5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A9AA6]">
                Tema Elemental
              </p>
            </div>

            <div className="py-1 space-y-0.5">
              {VERA_THEMES.map((item) => {
                const active = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    onClick={() => handleSelect(item.id)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-[2px] border px-2.5 py-1.5 text-left transition-colors",
                      active
                        ? "border-[#3E3E4B] bg-[#1B1B21] text-[#ECECEF]"
                        : "border-transparent text-[#9A9AA6] hover:bg-[#1B1B21] hover:text-[#ECECEF]"
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] border border-[#292932] bg-[#0D0D10]">
                        {item.element ? (
                          <ElementSymbol
                            element={item.element}
                            colored
                            className="h-3.5 w-3.5"
                          />
                        ) : item.id === "claro" ? (
                          <Sun
                            className="h-3.5 w-3.5 text-amber-500"
                            strokeWidth={1.75}
                          />
                        ) : (
                          <Moon
                            className="h-3.5 w-3.5 text-[#ECECEF]"
                            strokeWidth={1.75}
                          />
                        )}
                      </span>
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-medium text-[#ECECEF]">
                          {item.label}
                        </span>
                        <span className="block truncate font-mono text-[10px] text-[#6E6E7A]">
                          {item.subtitle}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className="h-2 w-2 rounded-full border border-[#292932]"
                        style={{ backgroundColor: item.swatch }}
                      />
                      {active && (
                        <Check
                          className="h-3.5 w-3.5 text-[#ECECEF]"
                          strokeWidth={2}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-[#292932] pt-1.5 mt-1 px-2 py-1">
              <button
                type="button"
                role="switch"
                aria-checked={bgAnimations}
                onClick={toggleBgAnimations}
                className="flex w-full items-center justify-between gap-2 rounded-[2px] px-1 py-1 text-left transition-colors hover:bg-[#1B1B21]"
              >
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                  <Sparkles className="h-3 w-3" strokeWidth={1.5} />
                  Animações de fundo
                </span>
                <span
                  className={cn(
                    "relative inline-flex h-4 w-7 shrink-0 items-center rounded-full border transition-colors",
                    bgAnimations
                      ? "border-[#ECECEF] bg-[#ECECEF]"
                      : "border-[#3E3E4B] bg-[#0D0D10]"
                  )}
                >
                  <span
                    className={cn(
                      "inline-block h-2.5 w-2.5 rounded-full transition-transform",
                      bgAnimations
                        ? "translate-x-3.5 bg-[#0D0D10]"
                        : "translate-x-0.5 bg-[#6E6E7A]"
                    )}
                  />
                </span>
              </button>
            </div>
          </div>
          </>,
          document.body
        )}
    </>
  );
}
