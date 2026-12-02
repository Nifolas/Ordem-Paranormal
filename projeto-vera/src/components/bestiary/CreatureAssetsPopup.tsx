"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Download, Eye, Loader2, X } from "lucide-react";
import type { GroupTokenItem } from "@/lib/bestiary-groups";
import {
  downloadTransparentImage,
  slugifyFilename,
} from "@/lib/token-download";
import { cn } from "@/lib/utils";

export function CreatureAssetsPopup({
  open,
  onClose,
  creatureName,
  baseVd,
  tokens,
  activePreviewSrc,
  onUsePreview,
}: {
  open: boolean;
  onClose: () => void;
  creatureName: string;
  baseVd?: number;
  tokens: GroupTokenItem[];
  activePreviewSrc?: string;
  onUsePreview?: (token: GroupTokenItem) => void;
}) {
  const [busySrc, setBusySrc] = useState<string | null>(null);
  const [downloadedSrc, setDownloadedSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setBusySrc(null);
      setDownloadedSrc(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const cleanBaseName = creatureName.replace(/\([^)]*\)/g, "").trim();
  const baseSlug = slugifyFilename(cleanBaseName);

  const buildFileSlug = (tok: GroupTokenItem, index: number) => {
    const labelSlug = slugifyFilename(tok.label);
    if (
      index === 0 ||
      labelSlug === "normal" ||
      labelSlug === "arte-oficial" ||
      labelSlug === "arte-do-livro" ||
      labelSlug === "miniatura-oficial" ||
      baseSlug.includes(labelSlug)
    ) {
      return baseSlug;
    }
    return `${baseSlug}-${labelSlug}`;
  };

  const handleDownload = async (tok: GroupTokenItem, index: number) => {
    if (busySrc) return;
    setBusySrc(tok.src);
    try {
      await downloadTransparentImage(tok.src, buildFileSlug(tok, index));
      setDownloadedSrc(tok.src);
      window.setTimeout(() => {
        setDownloadedSrc((prev) => (prev === tok.src ? null : prev));
      }, 1800);
    } finally {
      setBusySrc(null);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Baixar PNG sem fundo — ${cleanBaseName}`}
    >
      <div
        className="flex max-h-[80vh] w-[92vw] max-w-2xl flex-col overflow-hidden rounded-[3px] border border-[#292932] bg-[#141418] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header simples */}
        <div className="flex items-center justify-between gap-3 border-b border-[#292932] px-5 py-3.5">
          <div className="min-w-0">
            <h3 className="truncate font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#ECECEF]">
              Baixar PNG sem fundo — {cleanBaseName}
            </h3>
            <p className="text-[11px] text-[#9A9AA6] mt-0.5">
              Clique em qualquer versão para baixar o arquivo original transparente.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar pop-up de versões PNG"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-[#292932] bg-[#1B1B21] text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF] transition-colors"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Grid limpo de versões PNG */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 vera-dropdown-scroll">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {tokens.map((tok, index) => {
              const isBusy = busySrc === tok.src;
              const isDone = downloadedSrc === tok.src;
              const isPreview = activePreviewSrc === tok.src;
              const showVdTag =
                tok.isDifferentForm &&
                baseVd !== undefined &&
                tok.formVd !== baseVd;

              return (
                <div
                  key={tok.src}
                  className={cn(
                    "group flex flex-col overflow-hidden rounded-[3px] border bg-[#1B1B21] transition-colors",
                    isPreview
                      ? "border-[#ECECEF]"
                      : "border-[#292932] hover:border-[#3E3E4B]"
                  )}
                >
                  {/* Clique principal: baixar PNG sem fundo */}
                  <button
                    type="button"
                    disabled={busySrc !== null}
                    onClick={() => void handleDownload(tok, index)}
                    className="flex flex-1 flex-col text-left focus:outline-none disabled:opacity-70"
                    title={`Baixar ${tok.label} (PNG sem fundo)`}
                  >
                    <div className="relative flex h-32 w-full items-center justify-center bg-[#0D0D10] p-2.5">
                      <img
                        src={tok.src}
                        alt={tok.label}
                        className="h-full w-full object-contain"
                      />
                      {showVdTag && (
                        <span className="absolute left-2 top-2 rounded-[2px] bg-[#141418]/90 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-amber-300 border border-[#292932]">
                          VD {tok.formVd}
                        </span>
                      )}
                      <span
                        className={cn(
                          "absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider transition-colors",
                          isDone
                            ? "border-emerald-600/60 bg-emerald-700/80 text-white"
                            : "border-[#292932] bg-[#141418]/90 text-[#ECECEF] group-hover:border-[#ECECEF] group-hover:bg-[#ECECEF] group-hover:text-[#0D0D10]"
                        )}
                      >
                        {isBusy ? (
                          <Loader2 className="h-3 w-3 animate-spin" strokeWidth={1.5} />
                        ) : isDone ? (
                          <>
                            <Check className="h-3 w-3" strokeWidth={1.5} />
                            <span>Baixado</span>
                          </>
                        ) : (
                          <>
                            <Download className="h-3 w-3" strokeWidth={1.5} />
                            <span>PNG</span>
                          </>
                        )}
                      </span>
                    </div>

                    <div className="px-2.5 py-2 border-t border-[#292932]">
                      <span className="block truncate text-xs font-medium text-[#ECECEF]">
                        {tok.label}
                      </span>
                    </div>
                  </button>

                  {/* Ação secundária discreta (apenas dentro do modal da ficha): usar na prévia */}
                  {onUsePreview && (
                    <div className="border-t border-[#292932] px-2.5 py-1.5 bg-[#141418]">
                      <button
                        type="button"
                        onClick={() => onUsePreview(tok)}
                        className={cn(
                          "inline-flex w-full items-center justify-center gap-1 rounded-[2px] py-1 font-mono text-[10px] uppercase tracking-wider transition-colors",
                          isPreview
                            ? "bg-[#ECECEF] text-[#0D0D10] font-semibold"
                            : "text-[#9A9AA6] hover:bg-[#1B1B21] hover:text-[#ECECEF]"
                        )}
                      >
                        <Eye className="h-3 w-3" strokeWidth={1.5} />
                        <span>{isPreview ? "Na prévia" : "Usar na prévia"}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
