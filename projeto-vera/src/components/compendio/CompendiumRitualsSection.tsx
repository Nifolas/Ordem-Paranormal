"use client";

import React, { useMemo } from "react";
import { Search, Wand2 } from "lucide-react";
import type { AgentRitual, ParanormalElement } from "@/types/ordem";
import { ELEMENT_VISUALS } from "@/lib/ui-icons";
import {
  CANONICAL_ELEMENTS,
  groupSortedByCanonicalElement,
  sortRitualsCanonically,
} from "@/lib/element-order";
import { cn } from "@/lib/utils";
import { TermTooltip } from "@/components/ui/TermTooltip";
import { ElementSymbol } from "@/components/ui/ElementSymbol";
import { RitualVisualCard } from "@/components/sheet/RitualLibraryModal";
import { Input } from "@/components/ui/primitives";

interface CompendiumRitualsSectionProps {
  allRituals: AgentRitual[];
  search: string;
  onSearchChange: (value: string) => void;
  elementFilter: "Todos" | ParanormalElement;
  onElementFilterChange: (value: "Todos" | ParanormalElement) => void;
  circleFilter: number;
  onCircleFilterChange: (circle: number) => void;
  onSelectRitual: (ritual: AgentRitual) => void;
}

const CIRCLE_OPTIONS = [
  { c: 0, label: "Todos os Círculos" },
  { c: 1, label: "1º Círculo (1 PE)" },
  { c: 2, label: "2º Círculo (3 PE)" },
  { c: 3, label: "3º Círculo (6 PE)" },
  { c: 4, label: "4º Círculo (10 PE)" },
];

export function CompendiumRitualsSection({
  allRituals,
  search,
  onSearchChange,
  elementFilter,
  onElementFilterChange,
  circleFilter,
  onCircleFilterChange,
  onSelectRitual,
}: CompendiumRitualsSectionProps) {
  const q = search.trim().toLowerCase();

  const sortedFilteredRituals = useMemo(() => {
    const filtered = allRituals.filter((r) => {
      if (elementFilter !== "Todos" && r.element !== elementFilter) {
        return false;
      }
      if (circleFilter > 0 && r.circle !== circleFilter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q)
      );
    });
    return sortRitualsCanonically(filtered);
  }, [allRituals, elementFilter, circleFilter, q]);

  const elementBlocks = useMemo(
    () => groupSortedByCanonicalElement(sortedFilteredRituals, "Outros"),
    [sortedFilteredRituals]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#ECECEF]">
            Rituais ({allRituals.length})
          </h1>
          <p className="text-xs text-[#9A9AA6] mt-0.5">
            Manifestações paranormais ordenadas por elemento e círculo (1º ao
            4º). Conjurar exige gastar <TermTooltip term="PE" label="PE" /> e
            passar no Custo do Paranormal (
            <TermTooltip term="DT" label="DT 20 + PE" />).
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E7A]" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar ritual por nome ou efeito..."
            className="pl-9 text-xs"
          />
        </div>
      </div>

      {/* Filtros na ordem canônica: Todos -> Sangue -> Morte -> Conhecimento -> Energia -> Medo */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        <button
          type="button"
          onClick={() => onElementFilterChange("Todos")}
          className={cn(
            "flex items-center gap-2 rounded-[3px] border p-2.5 text-left transition-colors",
            elementFilter === "Todos"
              ? "border-[#ECECEF] bg-[#1B1B21]"
              : "border-[#292932] bg-[#141418] hover:border-[#3E3E4B]"
          )}
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] border border-[#292932] bg-[#1B1B21] text-[#ECECEF]">
            <Wand2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          </div>
          <div>
            <div className="text-xs font-bold text-[#ECECEF]">Todos</div>
            <div className="font-mono text-[10px] text-[#9A9AA6]">
              {allRituals.length}
            </div>
          </div>
        </button>

        {CANONICAL_ELEMENTS.map((el) => {
          const vis = ELEMENT_VISUALS[el];
          const Icon = vis.icon;
          const active = elementFilter === el;
          const count = allRituals.filter((r) => r.element === el).length;

          return (
            <button
              key={el}
              type="button"
              onClick={() => onElementFilterChange(active ? "Todos" : el)}
              className={cn(
                "flex items-center gap-2 rounded-[3px] border p-2.5 text-left transition-colors",
                active
                  ? "border-[#ECECEF] bg-[#1B1B21]"
                  : "border-[#292932] bg-[#141418] hover:border-[#3E3E4B]"
              )}
            >
              <div
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] border",
                  vis.iconBoxCls
                )}
              >
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#ECECEF] truncate">
                  {el}
                </div>
                <div className="font-mono text-[10px] text-[#9A9AA6]">
                  {count} rituais
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {CIRCLE_OPTIONS.map((opt) => (
          <button
            key={opt.c}
            type="button"
            onClick={() => onCircleFilterChange(opt.c)}
            className={cn(
              "rounded-[3px] border px-2.5 py-1 text-xs font-medium transition-colors",
              circleFilter === opt.c
                ? "border-[#ECECEF] bg-[#1B1B21] text-[#ECECEF]"
                : "border-[#292932] bg-[#141418] text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF]"
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {elementFilter === "Todos" ? (
        <div className="space-y-7">
          {elementBlocks.map((block) => (
            <section key={block.label} className="space-y-3">
              <div className="flex items-center justify-between border-b border-[#292932] pb-2">
                <div className="flex items-center gap-2">
                  <ElementSymbol
                    element={block.items[0]?.element}
                    colored
                    className="h-4 w-4 shrink-0"
                  />
                  <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#ECECEF]">
                    {block.label}
                  </h2>
                  <span className="rounded-[2px] border border-[#292932] bg-[#1B1B21] px-1.5 py-0.5 font-mono text-[10px] leading-none text-[#9A9AA6]">
                    {block.items.length}
                  </span>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#6E6E7A]">
                  1º ao 4º Círculo
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {block.items.map((ritual) => (
                  <RitualVisualCard
                    key={ritual.id}
                    ritual={ritual}
                    onClick={() => onSelectRitual(ritual)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {sortedFilteredRituals.map((ritual) => (
            <RitualVisualCard
              key={ritual.id}
              ritual={ritual}
              onClick={() => onSelectRitual(ritual)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
