"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Download, Images, Loader2 } from "lucide-react";
import type { Threat } from "@/types/ordem";
import { getCreatureVariants } from "@/lib/asset-map";
import {
  buildGroupTokenGallery,
  type BestiaryGroup,
  type GroupTokenItem,
} from "@/lib/bestiary-groups";
import {
  downloadTransparentImage,
  slugifyFilename,
} from "@/lib/token-download";
import { ElementSymbol } from "@/components/ui/ElementSymbol";
import { cn } from "@/lib/utils";

export function CreatureArtPanel({
  threat,
  group,
  activeFormId,
  onSelectForm,
  onOpenLightbox,
}: {
  threat: Threat;
  group?: BestiaryGroup;
  activeFormId?: string;
  onSelectForm?: (formThreatId: string) => void;
  onOpenLightbox?: (src: string) => void;
}) {
  const tokens: GroupTokenItem[] = useMemo(() => {
    if (group) {
      return buildGroupTokenGallery(group);
    }
    return getCreatureVariants(threat).map((v) => ({
      id: v.id,
      label: v.label,
      src: v.src,
      formThreatId: threat.id,
      formLabel: "Padrão",
      formVd: threat.vd,
      isDifferentForm: false,
    }));
  }, [group, threat]);

  const currentFormId = activeFormId ?? threat.id;
  const [selectedSrc, setSelectedSrc] = useState<string>("");
  const [downloading, setDownloading] = useState(false);

  // Sincronia Forma -> Token: quando muda o grupo ou a forma ativa, seleciona o token daquela forma
  useEffect(() => {
    setDownloading(false);
    if (tokens.length === 0) {
      setSelectedSrc("");
      return;
    }
    setSelectedSrc((prev) => {
      const current = tokens.find((t) => t.src === prev);
      if (current && current.formThreatId === currentFormId) {
        return prev;
      }
      const forForm = tokens.find((t) => t.formThreatId === currentFormId);
      return forForm?.src ?? tokens[0].src;
    });
  }, [group?.id, currentFormId, tokens]);

  const activeToken =
    tokens.find((t) => t.src === selectedSrc) ?? tokens[0] ?? null;

  if (!activeToken) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-white/10 bg-[#0D0D14]">
        <ElementSymbol
          element={threat.element}
          className="h-32 w-32 opacity-70"
          iconClassName="text-white"
        />
      </div>
    );
  }

  const baseName = threat.name.replace(/\([^)]*\)/g, "").trim();
  const baseSlug = slugifyFilename(baseName);
  const labelSlug = slugifyFilename(activeToken.label);
  const variantSlug =
    activeToken.src === tokens[0]?.src ||
    labelSlug === "normal" ||
    labelSlug === "arte-oficial" ||
    labelSlug === "arte-do-livro" ||
    labelSlug === "miniatura-oficial" ||
    baseSlug.includes(labelSlug)
      ? baseSlug
      : `${baseSlug}-${labelSlug}`;

  const handleSelectToken = (tok: GroupTokenItem) => {
    setSelectedSrc(tok.src);
    // Sincronia Token -> Forma: se o token pertencer a outra ficha do grupo, atualiza os status
    if (onSelectForm && tok.formThreatId !== currentFormId) {
      onSelectForm(tok.formThreatId);
    }
  };

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadTransparentImage(activeToken.src, variantSlug);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-2.5">
      {/* Arte principal em destaque */}
      <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0D0D14]">
        {onOpenLightbox ? (
          <button
            type="button"
            onClick={() => onOpenLightbox(activeToken.src)}
            className="block h-64 w-full overflow-hidden focus:outline-none"
            aria-label={`Ampliar arte de ${threat.name} (${activeToken.label})`}
          >
            <img
              src={activeToken.src}
              alt={`${threat.name} — ${activeToken.label}`}
              className="h-full w-full object-contain p-2 transition-transform duration-200 hover:scale-[1.02]"
            />
          </button>
        ) : (
          <div className="flex h-64 w-full items-center justify-center overflow-hidden p-2">
            <img
              src={activeToken.src}
              alt={`${threat.name} — ${activeToken.label}`}
              className="h-full w-full object-contain"
            />
          </div>
        )}

        {tokens.length > 1 && (
          <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-200 backdrop-blur-sm">
            <Images className="h-3 w-3 text-indigo-300" />
            <span>{activeToken.label}</span>
          </span>
        )}
      </div>

      {/* Faixa de seleção de tokens / variações (sincronizada com a ficha) */}
      {tokens.length > 1 && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="font-medium">
              Tokens e variações ({tokens.length})
            </span>
            <span className="text-[10px] text-slate-500">
              Tokens com selo de VD atualizam os status automaticamente
            </span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 vera-dropdown-scroll">
            {tokens.map((tok) => {
              const active = tok.src === activeToken.src;
              const showVdTag =
                group &&
                group.forms.length > 1 &&
                tok.isDifferentForm &&
                tok.formVd !== group.baseThreat.vd;

              return (
                <button
                  key={tok.src}
                  type="button"
                  onClick={() => handleSelectToken(tok)}
                  title={
                    showVdTag
                      ? `${tok.label} (${tok.formLabel} · VD ${tok.formVd})`
                      : tok.label
                  }
                  className={cn(
                    "relative flex shrink-0 flex-col items-center gap-1 rounded-xl border p-1.5 text-center transition-all w-[92px]",
                    active
                      ? "border-indigo-400 bg-[#232A3E] text-white shadow-sm ring-1 ring-indigo-400/40"
                      : "border-slate-700/60 bg-[#1B2030] text-slate-300 hover:border-slate-500 hover:text-white"
                  )}
                >
                  <div
                    className="relative flex h-12 w-full items-center justify-center overflow-hidden rounded-lg border border-white/5 p-1"
                    style={{
                      backgroundImage:
                        "linear-gradient(45deg, rgba(255,255,255,0.04) 25%, transparent 25%), linear-gradient(-45deg, rgba(255,255,255,0.04) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(255,255,255,0.04) 75%), linear-gradient(-45deg, transparent 75%, rgba(255,255,255,0.04) 75%)",
                      backgroundSize: "10px 10px",
                      backgroundPosition: "0 0, 0 5px, 5px -5px, -5px 0px",
                      backgroundColor: "#0D0D14",
                    }}
                  >
                    <img
                      src={tok.src}
                      alt={tok.label}
                      className="h-full w-full object-contain"
                    />
                    {showVdTag && (
                      <span className="absolute right-0.5 top-0.5 rounded bg-slate-950/90 px-1 py-0.5 font-mono text-[8px] font-bold text-amber-300 border border-amber-400/30 leading-none">
                        VD {tok.formVd}
                      </span>
                    )}
                  </div>
                  <span className="w-full truncate text-[10px] font-medium leading-tight">
                    {tok.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Barra compacta de download PNG original sem fundo */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-700/60 bg-[#1B2030] px-3 py-2">
        <span className="text-[11px] font-medium text-slate-300 truncate">
          PNG original transparente ({variantSlug}.png)
        </span>
        <button
          type="button"
          disabled={downloading}
          onClick={handleDownload}
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/40 bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-100 hover:bg-indigo-500/30 disabled:opacity-50 transition-colors shrink-0"
        >
          {downloading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Download className="h-3.5 w-3.5" />
          )}
          <span>Baixar PNG (sem fundo)</span>
        </button>
      </div>
    </div>
  );
}
