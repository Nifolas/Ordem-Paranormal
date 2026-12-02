"use client";

import React from "react";
import { BookOpen, Users } from "lucide-react";
import type { ContentSource } from "@/types/ordem";
import {
  COMMUNITY_SOURCES,
  DEFAULT_ENABLED_SOURCES,
  OFFICIAL_SOURCES,
  SOURCE_BADGE_STYLES,
  getSourceMeta,
  isCommunitySource,
} from "@/lib/sources";
import { cn } from "@/lib/utils";

/** Badge discreto da fonte — exibido apenas para suplementos não oficiais. */
export function SourceBadge({
  source,
  className,
}: {
  source: ContentSource | undefined;
  className?: string;
}) {
  if (!source || !isCommunitySource(source)) return null;
  const meta = getSourceMeta(source);
  return (
    <span
      title={`${meta.label}${meta.author ? ` — ${meta.author}` : ""} (não oficial)`}
      className={cn(
        "inline-flex items-center rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] leading-none font-medium uppercase tracking-wider whitespace-nowrap",
        SOURCE_BADGE_STYLES[source],
        className
      )}
    >
      {meta.shortLabel}
    </span>
  );
}

export function SourceToggleGroup({
  enabled,
  onToggle,
  onSetCommunity,
  compact = false,
}: {
  enabled: ContentSource[] | undefined;
  onToggle: (src: ContentSource) => void;
  /** Liga/desliga todos os suplementos da comunidade de uma vez. */
  onSetCommunity?: (on: boolean) => void;
  compact?: boolean;
}) {
  const set = new Set(enabled ?? DEFAULT_ENABLED_SOURCES);
  const communityOn = COMMUNITY_SOURCES.filter((s) => set.has(s.id)).length;

  const btn = (id: ContentSource, label: string, title?: string) => {
    const active = set.has(id);
    return (
      <button
        key={id}
        type="button"
        title={title}
        onClick={() => onToggle(id)}
        className={cn(
          "rounded-[3px] border font-medium transition-colors",
          compact ? "px-2 py-1 text-[11px] leading-none" : "px-2.5 py-1.5 text-xs leading-none",
          active
            ? "border-[#ECECEF] bg-[#22222A] text-[#ECECEF]"
            : "border-[#292932] bg-[#141418] text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF]"
        )}
      >
        {active ? "✓ " : ""}
        {label}
      </button>
    );
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9A9AA6]">
          <BookOpen className="h-3 w-3" strokeWidth={1.5} /> Livros Oficiais
        </div>
        <div className="flex flex-wrap gap-1.5">
          {OFFICIAL_SOURCES.map((s) => btn(s.id, s.label))}
          {btn("homebrew", "Homebrew do Usuário")}
        </div>
      </div>

      <div className="space-y-1.5 border-t border-[#292932] pt-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9A9AA6]">
            <Users className="h-3 w-3" strokeWidth={1.5} /> Suplementos da Comunidade
            <span className="text-[#6E6E7A]">
              ({communityOn}/{COMMUNITY_SOURCES.length})
            </span>
          </div>
          {onSetCommunity && (
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
              <button
                type="button"
                onClick={() => onSetCommunity(true)}
                className="text-[#9A9AA6] hover:text-[#ECECEF] underline"
              >
                Ligar todos
              </button>
              <button
                type="button"
                onClick={() => onSetCommunity(false)}
                className="text-[#9A9AA6] hover:text-[#ECECEF] underline"
              >
                Desligar
              </button>
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {COMMUNITY_SOURCES.map((s) =>
            btn(
              s.id,
              s.label,
              s.author ? `${s.label} — ${s.author}` : s.label
            )
          )}
        </div>
      </div>
    </div>
  );
}

/** Helper puro: aplica toggle individual preservando ao menos 1 fonte ativa. */
export function toggleSourceList(
  current: ContentSource[] | undefined,
  src: ContentSource
): ContentSource[] {
  const list = current ?? DEFAULT_ENABLED_SOURCES;
  if (list.includes(src)) {
    return list.length === 1 ? list : list.filter((s) => s !== src);
  }
  return [...list, src];
}

export function setCommunityList(
  current: ContentSource[] | undefined,
  on: boolean
): ContentSource[] {
  const list = current ?? DEFAULT_ENABLED_SOURCES;
  const base = list.filter((s) => !isCommunitySource(s));
  return on ? [...base, ...COMMUNITY_SOURCES.map((s) => s.id)] : base;
}
