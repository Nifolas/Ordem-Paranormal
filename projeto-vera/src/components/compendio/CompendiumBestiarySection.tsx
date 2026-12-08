"use client";

import React, { useMemo } from "react";
import { ArrowRight, Download, Layers, Search, Skull } from "lucide-react";
import type { ParanormalElement, Threat } from "@/types/ordem";
import { ELEMENT_VISUALS } from "@/lib/ui-icons";
import { getCreatureImage } from "@/lib/asset-map";
import {
  buildGroupTokenGallery,
  matchesBestiaryGroupSearch,
  type BestiaryGroup,
} from "@/lib/bestiary-groups";
import {
  CANONICAL_BESTIARY_ELEMENTS,
  groupSortedByCanonicalElement,
  sortBestiaryGroupsCanonically,
} from "@/lib/element-order";
import { getCreatureAppearance } from "@/data/creature-appearances";
import {
  downloadTransparentImage,
  slugifyFilename,
} from "@/lib/token-download";
import { cn } from "@/lib/utils";
import { TermTooltip } from "@/components/ui/TermTooltip";
import { ElementSymbol, ElementWatermark } from "@/components/ui/ElementSymbol";
import { Badge, Card, Input } from "@/components/ui/primitives";

type BestiaryFilterElement = "Todos" | ParanormalElement | "Realidade";

interface CompendiumBestiarySectionProps {
  groupedThreats: BestiaryGroup[];
  search: string;
  onSearchChange: (value: string) => void;
  elementFilter: BestiaryFilterElement;
  onElementFilterChange: (value: BestiaryFilterElement) => void;
  onOpenCreature: (group: BestiaryGroup, initialThreat: Threat) => void;
  onOpenAssetsPopup: (group: BestiaryGroup) => void;
}

const ELEMENT_ACCENT: Record<string, string> = {
  Sangue: "#ef4444",
  Morte: "#94a3b8",
  Conhecimento: "#eab308",
  Energia: "#a78bfa",
  Medo: "#e2e8f0",
};

export function CompendiumBestiarySection({
  groupedThreats,
  search,
  onSearchChange,
  elementFilter,
  onElementFilterChange,
  onOpenCreature,
  onOpenAssetsPopup,
}: CompendiumBestiarySectionProps) {
  const q = search.trim().toLowerCase();

  const sortedFilteredEntries = useMemo(() => {
    const ordered = sortBestiaryGroupsCanonically(groupedThreats);
    return ordered
      .map((group) => {
        if (
          elementFilter !== "Todos" &&
          !group.forms.some((f) => f.threat.element === elementFilter)
        ) {
          return null;
        }
        const match = matchesBestiaryGroupSearch(group, q);
        if (!match.matched) return null;
        return {
          group,
          matchedFormId: match.matchedFormId,
          element: group.baseThreat.element,
        };
      })
      .filter(
        (
          entry
        ): entry is {
          group: BestiaryGroup;
          matchedFormId: string | undefined;
          element: Threat["element"];
        } => entry !== null
      );
  }, [groupedThreats, elementFilter, q]);

  const elementBlocks = useMemo(
    () =>
      groupSortedByCanonicalElement(sortedFilteredEntries, "Realidade / Outros"),
    [sortedFilteredEntries]
  );

  const renderCreatureCard = ({
    group,
    matchedFormId,
  }: {
    group: BestiaryGroup;
    matchedFormId: string | undefined;
  }) => {
    const threat = group.baseThreat;
    const vis = ELEMENT_VISUALS[threat.element] ?? ELEMENT_VISUALS.Sangue;
    const accent = ELEMENT_ACCENT[threat.element] ?? "#818cf8";
    const creatureImg = getCreatureImage(threat);

    const openGroupModal = () => {
      const initial =
        (matchedFormId
          ? group.forms.find((f) => f.threat.id === matchedFormId)?.threat
          : undefined) ?? group.baseThreat;
      onOpenCreature(group, initial);
    };

    return (
      <div
        key={group.id}
        role="button"
        tabIndex={0}
        onClick={openGroupModal}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openGroupModal();
          }
        }}
        className="group text-left cursor-pointer"
      >
        <Card
          className="vera-clickable-card relative h-full overflow-hidden rounded-[3px] border border-[#292932] border-t-2 bg-[#141418] p-4 space-y-3 transition-colors hover:border-[#3E3E4B] hover:bg-[#191920]"
          style={{ borderTopColor: accent }}
        >
          <div className="relative -mx-4 -mt-4 h-44 overflow-hidden bg-[#0D0D10] border-b border-[#292932]">
            <ElementWatermark
              element={threat.element}
              className="absolute inset-0 m-auto h-36 w-36 opacity-[0.14]"
            />
            {creatureImg ? (
              <img
                src={creatureImg}
                alt={group.displayName}
                className="relative z-10 h-full w-full object-contain object-center p-2"
              />
            ) : (
              <ElementSymbol
                element={threat.element}
                colored
                className="relative z-10 mx-auto h-full w-28 opacity-55"
              />
            )}
            {/* Vinheta suave nas bordas integrando a arte ao fundo do card */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-12 bg-gradient-to-t from-[var(--bg-panel)] via-[var(--bg-panel)]/35 to-transparent"
            />
            <div className="absolute right-2.5 top-2.5 z-20 flex items-center">
              <Badge
                variant="default"
                className="rounded-[2px] border border-[#292932] bg-[#141418]/90 px-2 py-0.5 font-mono text-[11px] text-[#ECECEF]"
              >
                VD {threat.vd}
              </Badge>
            </div>
            {group.forms.length > 1 && (
              <span className="absolute left-2.5 bottom-2.5 z-20 inline-flex items-center gap-1 rounded-[2px] border border-[#292932] bg-[#141418]/90 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#ECECEF]">
                <Layers className="h-3 w-3 text-[#9A9AA6]" strokeWidth={1.5} />
                <span>{group.forms.length} formas</span>
              </span>
            )}
            {creatureImg && (
              <button
                type="button"
                title="Baixar PNG sem fundo"
                aria-label={`Baixar PNG sem fundo de ${group.displayName}`}
                onClick={(e) => {
                  e.stopPropagation();
                  const groupTokens = buildGroupTokenGallery(group);
                  if (groupTokens.length > 1) {
                    onOpenAssetsPopup(group);
                  } else {
                    void downloadTransparentImage(
                      creatureImg,
                      slugifyFilename(
                        group.displayName.replace(/\([^)]*\)/g, "").trim()
                      )
                    );
                  }
                }}
                className="absolute right-2.5 bottom-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#292932] bg-[#141418]/85 text-[#9A9AA6] transition-colors hover:border-[#3E3E4B] hover:text-[#ECECEF]"
              >
                <Download className="h-4 w-4" strokeWidth={1.5} />
              </button>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 min-w-0">
              <ElementSymbol
                element={threat.element}
                colored
                className="h-5 w-5 shrink-0"
              />
              <h3 className="font-display text-sm font-bold text-[#ECECEF] truncate">
                {group.displayName}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  "rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                  vis.badgeCls
                )}
              >
                {threat.element}
              </span>
              <Badge variant="outline" className="text-[10px]">
                PV {threat.pv}
              </Badge>
              <Badge variant="outline" className="text-[10px]">
                DEF {threat.defense}
              </Badge>
            </div>
          </div>
          <p className="line-clamp-2 text-xs text-[#9A9AA6] leading-relaxed">
            {getCreatureAppearance(threat)}
          </p>
          <div className="flex items-center justify-between border-t border-[#292932] pt-2 font-mono text-[11px] uppercase tracking-wider text-[#9A9AA6] group-hover:text-[#ECECEF] transition-colors">
            <span>Abrir dossiê</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </div>
        </Card>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#ECECEF]">
            Bestiário ({groupedThreats.length})
          </h1>
          <p className="text-xs text-[#9A9AA6] mt-0.5">
            Criaturas do Outro Lado e ameaças da Realidade ordenadas por
            elemento e <TermTooltip term="VD" label="VD crescente" />. Clique em
            uma criatura para abrir a ficha completa e rolar ataques.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E7A]" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar criatura ou VD..."
            className="pl-9 text-xs"
          />
        </div>
      </div>

      {/* Filtros na ordem canônica: Todas -> Sangue -> Morte -> Conhecimento -> Energia -> Medo -> Realidade */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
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
            <Skull className="h-3.5 w-3.5" strokeWidth={1.5} />
          </div>
          <div>
            <div className="text-xs font-bold text-[#ECECEF]">Todas</div>
            <div className="font-mono text-[10px] text-[#9A9AA6]">
              {groupedThreats.length}
            </div>
          </div>
        </button>

        {CANONICAL_BESTIARY_ELEMENTS.map((el) => {
          const vis = ELEMENT_VISUALS[el];
          const Icon = vis.icon;
          const active = elementFilter === el;
          const count = groupedThreats.filter((g) =>
            g.forms.some((f) => f.threat.element === el)
          ).length;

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
                  {count}
                </div>
              </div>
            </button>
          );
        })}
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
                  VD crescente
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {block.items.map(renderCreatureCard)}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {sortedFilteredEntries.map(renderCreatureCard)}
        </div>
      )}
    </div>
  );
}
