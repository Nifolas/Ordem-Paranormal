"use client";

import React from "react";
import {
  BookOpen,
  Compass,
  FileText,
  Layers,
  Skull,
  Sparkles,
} from "lucide-react";
import type { ContentSource } from "@/types/ordem";
import { BOOK_COVERS } from "@/lib/asset-map";
import { cn } from "@/lib/utils";

export type BookGroupId =
  | "livro_basico"
  | "sobrevivendo_ao_horror"
  | "arquivos_secretos"
  | "suplementos"
  | "homebrew";

export type BookTabId = "todas" | BookGroupId;

export interface BookGroupMeta {
  id: BookGroupId;
  label: string;
  subtitle: string;
  recommended?: boolean;
  icon: React.ComponentType<{ className?: string }>;
  iconCls: string;
  cover?: string;
}

export const BOOK_GROUP_META: BookGroupMeta[] = [
  {
    id: "livro_basico",
    label: "Livro Básico",
    subtitle:
      "Opções clássicas do sistema oficial — ideais para seu primeiro agente.",
    recommended: true,
    icon: BookOpen,
    iconCls: "text-emerald-400",
    cover: BOOK_COVERS.livro_basico,
  },
  {
    id: "sobrevivendo_ao_horror",
    label: "Sobrevivendo ao Horror",
    subtitle:
      "Suplemento oficial focado em investigação e terror de sobrevivência.",
    icon: Skull,
    iconCls: "text-rose-400",
    cover: BOOK_COVERS.sobrevivendo_ao_horror,
  },
  {
    id: "arquivos_secretos",
    label: "Arquivos Secretos",
    subtitle: "Conteúdo temático das edições oficiais de Arquivos Secretos.",
    icon: FileText,
    iconCls: "text-amber-400",
    cover: BOOK_COVERS.arquivos_secretos,
  },
  {
    id: "suplementos",
    label: "Suplementos",
    subtitle:
      "Grimório do Cataclisma e expansões da comunidade habilitadas na ficha.",
    icon: Compass,
    iconCls: "text-purple-400",
    cover: BOOK_COVERS.suplementos,
  },
  {
    id: "homebrew",
    label: "Homebrew",
    subtitle: "Criações personalizadas adicionadas por você.",
    icon: Sparkles,
    iconCls: "text-pink-400",
  },
];

export function getContentBookGroup(src?: ContentSource): BookGroupId {
  const s = src ?? "livro_basico";
  if (s === "livro_basico") return "livro_basico";
  if (s === "sobrevivendo_ao_horror") return "sobrevivendo_ao_horror";
  if (s === "arquivos_secretos") return "arquivos_secretos";
  if (s === "homebrew") return "homebrew";
  return "suplementos";
}

interface BookSelectorGridProps {
  activeTab: BookTabId;
  onSelectTab: (tab: BookTabId) => void;
  counts: Record<BookTabId, number>;
  itemLabelPlural: string;
  hideEmptyAll?: boolean;
}

export function BookSelectorGrid({
  activeTab,
  onSelectTab,
  counts,
  itemLabelPlural,
  hideEmptyAll = false,
}: BookSelectorGridProps) {
  return (
    <div className="flex flex-wrap items-stretch gap-2.5">
      {BOOK_GROUP_META.map((group) => {
        const count = counts[group.id];
        if (count === 0 && (hideEmptyAll || group.id === "homebrew")) {
          return null;
        }
        const active = activeTab === group.id;
        const Icon = group.icon;

        return (
          <button
            key={group.id}
            type="button"
            onClick={() => onSelectTab(group.id)}
            className={cn(
              "group flex w-[124px] sm:w-[132px] flex-col items-center gap-2 rounded-[3px] border p-2 text-left transition-colors",
              active
                ? "border-[#ECECEF] bg-[#1B1B21] text-[#ECECEF]"
                : "border-[#292932] bg-[#141418] text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF]"
            )}
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2px] border border-[#292932] bg-[#0D0D10]">
              {group.cover ? (
                <>
                  <img
                    src={group.cover}
                    alt={group.label}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                </>
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#1B1B21]">
                  <Icon className={cn("h-6 w-6", group.iconCls)} />
                </div>
              )}
              {group.recommended && (
                <span className="absolute left-1.5 top-1.5 rounded-[2px] border border-emerald-500/40 bg-[#0D0D10]/85 px-1.5 py-0.5 font-mono text-[9px] leading-none font-semibold uppercase tracking-wider text-emerald-300">
                  Recomendado
                </span>
              )}
            </div>
            <div className="flex w-full flex-col items-center gap-0.5 text-center">
              <span className="text-[11px] font-semibold leading-tight">
                {group.label}
              </span>
              <span className="font-mono text-[10px] leading-none text-[#6E6E7A]">
                {count} {itemLabelPlural}
              </span>
            </div>
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => onSelectTab("todas")}
        className={cn(
          "inline-flex h-fit self-start items-center gap-1.5 rounded-[3px] border px-3 py-2 text-xs font-medium transition-colors",
          activeTab === "todas"
            ? "border-[#ECECEF] bg-[#1B1B21] text-[#ECECEF]"
            : "border-[#292932] bg-[#141418] text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF]"
        )}
      >
        <Layers className="h-3.5 w-3.5 text-[#9A9AA6]" strokeWidth={1.5} />
        <span>Todas</span>
        <span className="font-mono text-[10px] text-[#6E6E7A]">
          ({counts.todas})
        </span>
      </button>
    </div>
  );
}
