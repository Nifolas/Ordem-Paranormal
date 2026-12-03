"use client";

import React from "react";
import {
  AlertTriangle,
  Check,
  Dices,
  Heart,
  RotateCcw,
  Shield,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import type { FormulaRollResult } from "@/engine/sheetCalculator";
import type { ParsedRitualEffect } from "@/lib/ritual-cast-parser";
import { ElementSymbol } from "@/components/ui/ElementSymbol";
import { Button, Modal } from "@/components/ui/primitives";
import { cn, ELEMENT_STYLES, formatSigned } from "@/lib/utils";

export type RitualAppliedState = "none" | "self" | "ally";

export interface RitualResultModalProps {
  open: boolean;
  parsed: ParsedRitualEffect | null;
  rollResult: FormulaRollResult | null;
  appliedState: RitualAppliedState;
  alreadyActiveOnSheet: boolean;
  onClose: () => void;
  onReroll: () => void;
  onApplySelf: () => void;
  onApplyAlly: () => void;
}

export function RitualResultModal({
  open,
  parsed,
  rollResult,
  appliedState,
  alreadyActiveOnSheet,
  onClose,
  onReroll,
  onApplySelf,
  onApplyAlly,
}: RitualResultModalProps) {
  if (!parsed) return null;

  const elemStyle = ELEMENT_STYLES[parsed.element] ?? ELEMENT_STYLES.Medo;
  const isApplied = appliedState !== "none";
  const halfTotal =
    parsed.halfOnResist && rollResult
      ? Math.floor(rollResult.total / 2)
      : null;

  const drainAmount =
    parsed.targetScope === "drain" &&
    parsed.drainHealFraction &&
    rollResult
      ? Math.floor(rollResult.total * parsed.drainHealFraction)
      : null;

  const hasResistance =
    Boolean(parsed.resistance) &&
    !/^nenhum[a]?$/i.test(parsed.resistance.trim());

  const showEffectsCard =
    hasResistance ||
    parsed.officialConditionNames.length > 0 ||
    parsed.buffs.length > 0 ||
    parsed.sideEffects.length > 0;

  // Bloqueio de duplicação quando é buff puro já ativo na ficha (sem cura/PV temp numérico)
  const isPureBuffAlreadyActive =
    alreadyActiveOnSheet &&
    parsed.rollKind === "none" &&
    parsed.targetScope === "personal";

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Resultado do Ritual"
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        {/* Cabeçalho com Símbolo Colorido, Nome, Forma, Alvo e Duração */}
        <div
          className={cn(
            "rounded-[3px] border border-[#292932] border-l-[3px] bg-[#0D0D10] p-3.5 space-y-2",
            elemStyle.borderLeft
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <ElementSymbol
                element={parsed.element === "Variável" ? "Medo" : parsed.element}
                colored
                className="h-5 w-5 shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="font-display text-sm font-bold text-[#ECECEF] truncate">
                    {parsed.ritualName}
                  </h3>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase leading-none",
                      elemStyle.badge
                    )}
                  >
                    {parsed.versionLabel}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10px] text-[#9A9AA6]">
                  Alvo: <span className="text-[#ECECEF]">{parsed.effectiveTarget}</span>
                  {" · "}
                  Duração:{" "}
                  <span className="text-[#ECECEF]">{parsed.effectiveDuration}</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bloco de Resultado dos Dados (quando houver rolagem) */}
        {parsed.rollKind !== "none" && rollResult && (
          <div className="rounded-[3px] border border-[#292932] bg-[#141418] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {parsed.rollKind === "heal" ? (
                  <Heart className="h-3.5 w-3.5 text-emerald-400" strokeWidth={1.75} />
                ) : parsed.rollKind === "temp_pv" ? (
                  <Shield className="h-3.5 w-3.5 text-sky-400" strokeWidth={1.75} />
                ) : (
                  <Dices className="h-3.5 w-3.5 text-[#ECECEF]" strokeWidth={1.75} />
                )}
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#ECECEF]">
                  {parsed.rollLabel || "Resultado"}
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#9A9AA6]">
                {rollResult.effectiveFormula}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-[3px] border border-[#292932] bg-[#0D0D10] px-3.5 py-3">
              <div className="flex flex-wrap items-center gap-1 min-w-0">
                {rollResult.diceRolled.length > 0 ? (
                  <>
                    {rollResult.diceRolled.map((die, idx) => (
                      <React.Fragment key={idx}>
                        {idx > 0 && (
                          <span className="font-mono text-[10px] text-[#6E6E7A]">
                            +
                          </span>
                        )}
                        <span className="inline-flex h-6 min-w-[24px] items-center justify-center rounded-[2px] border border-[#292932] bg-[#1B1B21] px-1.5 font-mono text-xs font-semibold text-[#ECECEF]">
                          {die}
                        </span>
                      </React.Fragment>
                    ))}
                    {rollResult.bonus !== 0 && (
                      <span className="ml-1 font-mono text-xs font-semibold text-[#9A9AA6]">
                        {formatSigned(rollResult.bonus)}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="font-mono text-xs text-[#9A9AA6]">
                    Valor fixo
                  </span>
                )}
              </div>

              <div className="shrink-0 rounded-[3px] border border-[#3E3E4B] bg-[#1B1B21] px-3 py-1.5 text-right">
                <span className="block font-mono text-[9px] uppercase tracking-wider text-[#9A9AA6]">
                  Total
                </span>
                <span
                  className={cn(
                    "font-mono text-2xl font-bold leading-none tabular-nums",
                    parsed.rollKind === "heal"
                      ? "text-emerald-300"
                      : parsed.rollKind === "temp_pv"
                      ? "text-sky-300"
                      : "text-[#ECECEF]"
                  )}
                >
                  {rollResult.total}
                </span>
              </div>
            </div>

            {halfTotal !== null && (
              <div className="flex items-center justify-between rounded-[2px] border border-[#292932] bg-[#1B1B21] px-3 py-1.5 font-mono text-[11px] text-[#9A9AA6]">
                <span>Resistência reduz à metade</span>
                <strong className="text-[#ECECEF]">Metade: {halfTotal}</strong>
              </div>
            )}

            {!isApplied && rollResult.diceRolled.length > 0 && (
              <div className="flex justify-end">
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  onClick={onReroll}
                  className="font-mono text-[11px] text-[#9A9AA6] hover:text-[#ECECEF]"
                >
                  <RotateCcw className="h-3 w-3" /> Rolar Novamente
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Bloco de Efeitos, Resistência e Consequências */}
        {showEffectsCard && (
          <div className="rounded-[3px] border border-[#292932] bg-[#0D0D10] p-3.5 space-y-2.5 text-xs">
            {hasResistance && (
              <div className="flex items-center justify-between gap-2 border-b border-[#292932] pb-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                  Resistência
                </span>
                <span className="font-medium text-[#ECECEF]">
                  {parsed.resistance}
                </span>
              </div>
            )}

            {parsed.buffs.length > 0 && (
              <div className="space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                  Efeitos & Bônus
                </span>
                <ul className="space-y-1">
                  {parsed.buffs.map((b, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-1.5 text-[#ECECEF] leading-relaxed"
                    >
                      <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-[#9A9AA6]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {parsed.officialConditionNames.length > 0 && (
              <div className="space-y-1.5">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                  Condições Aplicáveis
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {parsed.officialConditionNames.map((name) => (
                    <span
                      key={name}
                      className="rounded-[2px] border border-[#3E3E4B] bg-[#1B1B21] px-2 py-0.5 font-mono text-[10px] text-[#ECECEF]"
                    >
                      {name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {parsed.sideEffects.length > 0 && (
              <div className="rounded-[2px] border border-amber-500/30 bg-amber-950/20 px-2.5 py-2 space-y-1">
                <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                  <AlertTriangle className="h-3 w-3" /> Consequência
                </span>
                {parsed.sideEffects.map((se, idx) => (
                  <p key={idx} className="text-[11px] text-amber-100/90">
                    {se}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Ações Rápidas na Ficha (Conjurador vs. Aliado / Drenagem) */}
        <div className="space-y-2 border-t border-[#292932] pt-3">
          {parsed.targetScope === "personal" && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              {appliedState === "self" ? (
                <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-emerald-500/40 bg-emerald-950/30 px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-300">
                  <Check className="h-3.5 w-3.5" /> Aplicado em Mim
                </span>
              ) : isPureBuffAlreadyActive ? (
                <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#3E3E4B] bg-[#1B1B21] px-3 py-1.5 font-mono text-[11px] text-[#9A9AA6]">
                  <Check className="h-3.5 w-3.5" /> Já ativo na Ficha
                </span>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={onApplySelf}
                >
                  <User className="h-3.5 w-3.5" /> + Aplicar na Minha Ficha
                </Button>
              )}

              <Button type="button" variant="outline" size="sm" onClick={onClose}>
                Fechar
              </Button>
            </div>
          )}

          {parsed.targetScope === "ally_or_self" && (
            <div className="space-y-2">
              {isApplied ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-emerald-500/40 bg-emerald-950/30 px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-300">
                    <Check className="h-3.5 w-3.5" />
                    {appliedState === "self"
                      ? "Aplicado em Mim"
                      : "Registrado para Aliado"}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onClose}
                  >
                    Fechar
                  </Button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={onApplySelf}
                      disabled={
                        alreadyActiveOnSheet && parsed.rollKind === "none"
                      }
                    >
                      <User className="h-3.5 w-3.5" />
                      {alreadyActiveOnSheet && parsed.rollKind === "none"
                        ? "Já ativo em Mim"
                        : "Aplicar em Mim"}
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={onApplyAlly}
                    >
                      <Users className="h-3.5 w-3.5" /> Aplicar em Aliado / Outro
                      Alvo
                    </Button>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={onClose}
                  >
                    Fechar
                  </Button>
                </div>
              )}
            </div>
          )}

          {parsed.targetScope === "drain" && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              {appliedState === "self" ? (
                <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-emerald-500/40 bg-emerald-950/30 px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-300">
                  <Check className="h-3.5 w-3.5" /> Aplicado em Mim
                </span>
              ) : drainAmount !== null && drainAmount > 0 ? (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={onApplySelf}
                >
                  <Heart className="h-3.5 w-3.5" />{" "}
                  {parsed.drainGrantsTempPv
                    ? `Aplicar +${drainAmount} PV Temp em Mim`
                    : `Aplicar Cura (+${drainAmount} PV) em Mim`}
                </Button>
              ) : (
                <span className="font-mono text-[11px] text-[#9A9AA6]">
                  Dano aplicado ao alvo
                </span>
              )}
              <Button type="button" variant="outline" size="sm" onClick={onClose}>
                Fechar
              </Button>
            </div>
          )}

          {parsed.targetScope === "offensive" && (
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                Efeito ofensivo · sem alteração na sua ficha
              </span>
              <Button type="button" variant="primary" size="sm" onClick={onClose}>
                Fechar
              </Button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
