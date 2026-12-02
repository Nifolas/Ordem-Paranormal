"use client";

import React from "react";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import type { OriginDefinition } from "@/types/ordem";
import { SKILLS_BY_KEY } from "@/data/skills";
import { SourceBadge } from "@/components/SourceToggles";
import { cn } from "@/lib/utils";

interface OriginOptionCardProps {
  origin: OriginDefinition;
  selected: boolean;
  expanded: boolean;
  onSelect: () => void;
  onToggleExpand: () => void;
}

export function OriginOptionCard({
  origin,
  selected,
  expanded,
  onSelect,
  onToggleExpand,
}: OriginOptionCardProps) {
  const isLongPower = origin.powerDescription.length > 155;

  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        "w-full cursor-pointer rounded-[3px] border border-l-2 px-4 py-3 text-left transition-colors space-y-2",
        selected
          ? "border-[#ECECEF] border-l-[#ECECEF] bg-[#1B1B21]"
          : "border-[#292932] border-l-[#3E3E4B] bg-[#141418] hover:border-[#3E3E4B] hover:bg-[#191920]"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <span
            className={cn(
              "flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border font-mono text-[10px]",
              selected
                ? "border-[#ECECEF] bg-[#ECECEF] text-[#0D0D10]"
                : "border-[#3E3E4B] bg-[#141418] text-transparent"
            )}
          >
            <Check className="h-3 w-3" strokeWidth={2} />
          </span>
          <h3 className="font-display text-sm font-semibold text-[#ECECEF]">
            {origin.name}
          </h3>
          <SourceBadge source={origin.source} />
          <button
            type="button"
            aria-label={`${expanded ? "Recolher" : "Expandir"} ${origin.name}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand();
            }}
            className="rounded-[2px] p-1 text-[#9A9AA6] hover:bg-[#22222A] hover:text-[#ECECEF] transition-colors"
          >
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 transition-transform",
                expanded && "rotate-180"
              )}
              strokeWidth={1.5}
            />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {origin.trainedSkills.map((sk) => (
            <span
              key={sk}
              className="inline-flex items-center rounded-[2px] border border-[#292932] bg-[#141418] px-2 py-0.5 font-mono text-[10px] leading-none font-medium uppercase tracking-wider text-[#ECECEF]"
            >
              {SKILLS_BY_KEY[sk]?.name ?? sk}
            </span>
          ))}
          {origin.trainedSkillNotes?.map((note, idx) => (
            <span
              key={idx}
              className="inline-flex items-center rounded-[2px] border border-[#292932] bg-transparent px-2 py-0.5 font-mono text-[10px] leading-none font-medium uppercase tracking-wider text-[#9A9AA6]"
            >
              {note}
            </span>
          ))}
        </div>
      </div>

      {expanded && origin.prerequisites && (
        <p className="font-mono text-[11px] text-amber-300">
          Pré-requisito: {origin.prerequisites}
        </p>
      )}

      {expanded && (
        <div className="rounded-[2px] border border-[#292932] bg-[#0D0D10] px-3.5 py-2.5 space-y-1">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-purple-300">
                PODER · {origin.powerName}
              </span>
              {(origin.powerPeCost ?? 0) > 0 && (
                <span className="font-mono text-[10px] text-amber-300">
                  ({origin.powerPeCost} PE)
                </span>
              )}
            </div>

            {isLongPower && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleExpand();
                }}
                className="inline-flex items-center gap-1 font-mono text-[10px] text-[#9A9AA6] hover:text-[#ECECEF]"
              >
                Recolher <ChevronUp className="h-3 w-3" />
              </button>
            )}
          </div>

          <p className="text-[13px] text-[#9A9AA6] leading-relaxed">
            {origin.powerDescription}
          </p>
        </div>
      )}
    </div>
  );
}
