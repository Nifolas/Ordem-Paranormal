"use client";

import React, { useState } from "react";
import { Dices } from "lucide-react";
import type {
  ClassDefinition as AgentClassDefinition,
  AgentRitual,
  CurseDefinition,
  InventoryItem,
  ModificationDefinition,
  OriginDefinition,
  PowerDefinition,
  TrailDefinition,
} from "@/types/ordem";
import { SKILLS_BY_KEY } from "@/data/skills";
import { SourceBadge } from "@/components/SourceToggles";
import { ThemedRitualSymbol } from "@/components/ui/ElementSymbol";
import { Badge, Button, Modal } from "@/components/ui/primitives";

const ROMAN_CAT = ["0", "I", "II", "III", "IV"];

interface CompendiumDetailModalsProps {
  allClasses: AgentClassDefinition[];
  detailOrigin: OriginDefinition | null;
  onCloseOrigin: () => void;
  detailClass: AgentClassDefinition | null;
  onCloseClass: () => void;
  detailTrail: TrailDefinition | null;
  onCloseTrail: () => void;
  detailPower: PowerDefinition | null;
  onClosePower: () => void;
  detailRitual: AgentRitual | null;
  onCloseRitual: () => void;
  detailItem: InventoryItem | null;
  onCloseItem: () => void;
  detailMod: ModificationDefinition | null;
  onCloseMod: () => void;
  detailCurse: CurseDefinition | null;
  onCloseCurse: () => void;
}

export function CompendiumDetailModals({
  allClasses,
  detailOrigin,
  onCloseOrigin,
  detailClass,
  onCloseClass,
  detailTrail,
  onCloseTrail,
  detailPower,
  onClosePower,
  detailRitual,
  onCloseRitual,
  detailItem,
  onCloseItem,
  detailMod,
  onCloseMod,
  detailCurse,
  onCloseCurse,
}: CompendiumDetailModalsProps) {
  const [fateCubeRoll, setFateCubeRoll] = useState<{
    side: number;
    d20: number;
  } | null>(null);

  return (
    <>
      <Modal
        open={Boolean(detailOrigin)}
        onClose={onCloseOrigin}
        title={detailOrigin?.name ?? "Origem"}
        description="Origem de Investigador"
      >
        {detailOrigin && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <SourceBadge source={detailOrigin.source} />
              <Badge variant="success">
                Perícias:{" "}
                {(detailOrigin.trainedSkillNotes &&
                detailOrigin.trainedSkillNotes.length > 0
                  ? detailOrigin.trainedSkillNotes
                  : detailOrigin.trainedSkills.map(
                      (k) => SKILLS_BY_KEY[k]?.name ?? k
                    )
                ).join(" e ")}
              </Badge>
            </div>
            {detailOrigin.description && (
              <p className="text-zinc-300 leading-relaxed">
                {detailOrigin.description}
              </p>
            )}
            <div className="rounded-lg border border-white/15 bg-[#0C0C10] p-4 space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-300 block">
                Poder de Origem · {detailOrigin.powerName}
              </span>
              <p className="text-sm text-zinc-200 leading-relaxed">
                {detailOrigin.powerDescription}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(detailClass)}
        onClose={onCloseClass}
        title={detailClass?.name ?? "Classe"}
        description={detailClass?.description}
      >
        {detailClass && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-3 gap-2.5 font-mono">
              <div className="rounded-lg border border-white/10 bg-[#0C0C10] p-3">
                <span className="text-[10px] text-rose-400 block">
                  PV INICIAL
                </span>
                <span className="text-sm font-bold text-zinc-100">
                  {detailClass.initialPv} (+{detailClass.pvPerLevel}/NEX)
                </span>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#0C0C10] p-3">
                <span className="text-[10px] text-amber-400 block">
                  PE INICIAL
                </span>
                <span className="text-sm font-bold text-zinc-100">
                  {detailClass.initialPe} (+{detailClass.pePerLevel}/NEX)
                </span>
              </div>
              <div className="rounded-lg border border-white/10 bg-[#0C0C10] p-3">
                <span className="text-[10px] text-sky-400 block">
                  SAN INICIAL
                </span>
                <span className="text-sm font-bold text-zinc-100">
                  {detailClass.initialSan} (+{detailClass.sanPerLevel}/NEX)
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-[#0C0C10] p-3.5 space-y-1">
              <span className="font-mono text-[10px] uppercase text-zinc-400 block">
                Perícias & Proficiências
              </span>
              <p className="text-zinc-200">
                <strong>Perícias:</strong> {detailClass.defaultSkillCount}
              </p>
              <p className="text-zinc-300">
                <strong>Proficiências:</strong> {detailClass.baseProficiencies}
              </p>
            </div>

            <div className="rounded-lg border border-white/15 bg-[#0C0C10] p-4 space-y-1.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-amber-300 block">
                Habilidade Base · {detailClass.baseAbility.name} (
                {detailClass.baseAbility.peCost} PE)
              </span>
              <p className="text-sm text-zinc-200 leading-relaxed">
                {detailClass.baseAbility.description}
              </p>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(detailTrail)}
        onClose={onCloseTrail}
        title={detailTrail?.name ?? "Trilha"}
        description={detailTrail?.description}
      >
        {detailTrail && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-2">
              <SourceBadge source={detailTrail.source} />
              <Badge variant="default">
                Classe:{" "}
                {allClasses.find((c) => c.id === detailTrail.classId)?.name ??
                  detailTrail.classId}
              </Badge>
            </div>
            <div className="space-y-2.5">
              {detailTrail.abilitiesByNex.map((m) => (
                <div
                  key={`${detailTrail.id}-${m.nex}`}
                  className="rounded-lg border border-white/10 bg-[#0C0C10] p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-zinc-100">
                      {m.name}
                    </span>
                    <Badge variant="outline" className="font-mono">
                      {detailTrail.classId === "sobrevivente"
                        ? `Estágio ${m.nex}`
                        : `NEX ${m.nex}%`}
                    </Badge>
                  </div>
                  <p className="text-zinc-300 leading-relaxed">
                    {m.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(detailPower)}
        onClose={onClosePower}
        title={detailPower?.name ?? "Poder"}
      >
        {detailPower && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <SourceBadge source={detailPower.source} />
              {detailPower.element && (
                <Badge variant="warning">{detailPower.element}</Badge>
              )}
              <Badge variant="outline">
                {(detailPower.peCost ?? 0) > 0
                  ? `${detailPower.peCost} PE`
                  : "Passiva"}
              </Badge>
              {detailPower.prerequisites && (
                <Badge variant="default">
                  Pré-req: {detailPower.prerequisites}
                </Badge>
              )}
            </div>
            <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-line">
              {detailPower.description}
            </p>
            {detailPower.affinityDescription && (
              <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3.5 space-y-1">
                <span className="font-mono text-[10px] font-bold uppercase text-amber-300 block">
                  Afinidade (NEX 50%+)
                </span>
                <p className="text-zinc-100 leading-relaxed">
                  {detailPower.affinityDescription}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(detailRitual)}
        onClose={onCloseRitual}
        title={
          detailRitual
            ? `${detailRitual.name} (${detailRitual.circle}º Círculo · ${detailRitual.element})`
            : "Ritual"
        }
      >
        {detailRitual && (
          <div className="space-y-4 text-xs">
            <div className="relative flex h-56 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#0D0D14]">
              <ThemedRitualSymbol
                ritual={detailRitual}
                className="h-full w-full p-5"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono">
              <div className="rounded border border-white/10 bg-[#0C0C10] p-2.5">
                <span className="text-[10px] text-zinc-400 block">
                  EXECUÇÃO
                </span>
                <span className="font-bold text-zinc-100">
                  {detailRitual.execution}
                </span>
              </div>
              <div className="rounded border border-white/10 bg-[#0C0C10] p-2.5">
                <span className="text-[10px] text-zinc-400 block">ALCANCE</span>
                <span className="font-bold text-zinc-100">
                  {detailRitual.range}
                </span>
              </div>
              <div className="rounded border border-white/10 bg-[#0C0C10] p-2.5">
                <span className="text-[10px] text-zinc-400 block">ALVO</span>
                <span className="font-bold text-zinc-100">
                  {detailRitual.target}
                </span>
              </div>
              <div className="rounded border border-white/10 bg-[#0C0C10] p-2.5">
                <span className="text-[10px] text-zinc-400 block">DURAÇÃO</span>
                <span className="font-bold text-zinc-100">
                  {detailRitual.duration}
                </span>
              </div>
            </div>

            {detailRitual.resistance && (
              <p className="font-mono text-xs text-amber-300">
                Resistência: {detailRitual.resistance}
              </p>
            )}

            <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-line">
              {detailRitual.description}
            </p>

            {detailRitual.discente && (
              <div className="rounded-lg border border-sky-500/35 bg-sky-500/10 p-3 space-y-1">
                <span className="font-mono text-[10px] font-bold uppercase text-sky-300 block">
                  Discente
                </span>
                <p className="text-zinc-100 leading-relaxed">
                  {detailRitual.discente}
                </p>
              </div>
            )}

            {detailRitual.verdadeira && (
              <div className="rounded-lg border border-purple-500/35 bg-purple-500/10 p-3 space-y-1">
                <span className="font-mono text-[10px] font-bold uppercase text-purple-300 block">
                  Verdadeira
                </span>
                <p className="text-zinc-100 leading-relaxed">
                  {detailRitual.verdadeira}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(detailItem)}
        onClose={() => {
          setFateCubeRoll(null);
          onCloseItem();
        }}
        title={detailItem?.name ?? "Equipamento"}
      >
        {detailItem && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <SourceBadge source={detailItem.source} />
              {detailItem.creatureOrigin && (
                <Badge variant="outline">
                  Recompensa de: {detailItem.creatureOrigin}
                </Badge>
              )}
              {detailItem.rarity && (
                <Badge variant="outline">{detailItem.rarity}</Badge>
              )}
              <Badge variant="default">
                Categoria {ROMAN_CAT[detailItem.category]}
              </Badge>
              <Badge variant="outline">{detailItem.spaces} espaço(s)</Badge>
              {detailItem.damageFormula && (
                <Badge variant="danger">
                  Dano {detailItem.damageFormula} ({detailItem.damageType}) ·
                  Crítico {detailItem.threatRange ?? 20}/x
                  {detailItem.critMultiplier ?? 2}
                </Badge>
              )}
              {detailItem.defenseBonus ? (
                <Badge variant="success">
                  +{detailItem.defenseBonus} Defesa
                </Badge>
              ) : null}
            </div>
            <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-line">
              {detailItem.description}
            </p>
            {detailItem.interactiveAction === "roll_fate_cube" && (
              <div className="space-y-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setFateCubeRoll({
                      side: 1 + Math.floor(Math.random() * 6),
                      d20: 1 + Math.floor(Math.random() * 20),
                    })
                  }
                >
                  <Dices className="mr-2 h-4 w-4" /> Rolar Cubo (1d6 + 1d20)
                </Button>
                {fateCubeRoll && (
                  <p className="text-xs text-violet-200" aria-live="polite">
                    Lado {fateCubeRoll.side} —{" "}
                    {(
                      [
                        "Sangue",
                        "Morte",
                        "Conhecimento",
                        "Energia",
                        "Medo",
                        "Bibliotecários",
                      ] as const
                    )[fateCubeRoll.side - 1]}{" "}
                    · d20 {fateCubeRoll.d20}:{" "}
                    {fateCubeRoll.d20 % 2 === 0 ? "Sorte" : "Azar"}
                    {fateCubeRoll.side === 6 && fateCubeRoll.d20 === 1
                      ? " · falha crítica do Cubo"
                      : ""}
                    {fateCubeRoll.side === 6 && fateCubeRoll.d20 === 20
                      ? " · dois sucessos automáticos"
                      : ""}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(detailMod)}
        onClose={onCloseMod}
        title={detailMod?.name ?? "Modificação"}
      >
        {detailMod && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-2">
              <SourceBadge source={detailMod.source} />
              <Badge variant="default">
                Aplica-se a: {detailMod.appliesTo}
              </Badge>
              <Badge variant="outline">
                +{detailMod.categoryIncrease} Categoria
              </Badge>
            </div>
            <p className="text-sm text-zinc-200 leading-relaxed">
              {detailMod.description}
            </p>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(detailCurse)}
        onClose={onCloseCurse}
        title={detailCurse?.name ?? "Maldição"}
      >
        {detailCurse && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-2">
              <SourceBadge source={detailCurse.source} />
              <Badge variant="warning">{detailCurse.element}</Badge>
              <Badge variant="default">
                Aplica-se a: {detailCurse.appliesTo}
              </Badge>
            </div>
            <p className="text-sm text-zinc-200 leading-relaxed">
              {detailCurse.description}
            </p>
          </div>
        )}
      </Modal>
    </>
  );
}
