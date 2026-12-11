"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertOctagon,
  Brain,
  ChevronDown,
  ChevronUp,
  Check,
  Dices,
  Footprints,
  Heart,
  Lock,
  Minus,
  Pencil,
  Plus,
  Shield,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Trash2,
  Unlock,
  Wind,
  X,
  Zap,
} from "lucide-react";
import type { GlossaryTermKey } from "@/lib/glossary";
import type { Agent, AttributeKey } from "@/types/ordem";
import { getOriginById } from "@/data/origins";
import { COMMUNITY_CONDITIONS } from "@/data/supplements";
import { CONDITIONS } from "@/data/conditions";
import {
  calculateCombatStats,
  calculateLoadAndCategories,
  evaluateVitalConditions,
  getAgentEffectiveVitals,
  getTrailCarryBonus,
} from "@/lib/ordem-rules";
import { clamp, cn, ELEMENT_STYLES } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { AttributePentagram } from "./AttributePentagram";
import { TermTooltip } from "@/components/ui/TermTooltip";
import {
  Badge,
  Button,
  Card,
  Input,
  NumericInput,
  Select,
} from "@/components/ui/primitives";

const COMMON_DAMAGE_TYPES = [
  "Balístico",
  "Corte",
  "Impacto",
  "Perfuração",
  "Fogo",
  "Frio",
  "Eletricidade",
  "Químico",
  "Mental",
  "Sangue",
  "Morte",
  "Conhecimento",
  "Energia",
];

function VitalStackBar({
  label,
  glossaryTerm,
  icon: Icon,
  accentClass,
  barColor,
  current,
  temp,
  max,
  autoCalc,
  alertBadge,
  alertTone,
  onAdjust,
  onSetCurrent,
  onSetTemp,
  onToggleAuto,
  onSetMaxOverride,
}: {
  label: string;
  glossaryTerm?: GlossaryTermKey;
  icon?: React.ComponentType<{ className?: string }>;
  accentClass: string;
  barColor: string;
  current: number;
  temp?: number;
  max: number;
  autoCalc: boolean;
  alertBadge?: string | null;
  alertTone?: "warning-pv" | "critical-pv" | "warning-mental" | "critical-mental" | null;
  onAdjust: (delta: number) => void;
  onSetCurrent: (val: number) => void;
  onSetTemp?: (val: number) => void;
  onToggleAuto: () => void;
  onSetMaxOverride: (val: number) => void;
}) {
  const pct = max > 0 ? clamp((current / max) * 100, 0, 100) : 0;
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [showTempInput, setShowTempInput] = useState(false);
  const [popoverCoords, setPopoverCoords] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const portalPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!popoverOpen) return;
    const updatePosition = () => {
      if (!popoverRef.current) return;
      const rect = popoverRef.current.getBoundingClientRect();
      setPopoverCoords({
        top: rect.bottom + 6,
        left: Math.max(
          8,
          Math.min(
            rect.left,
            window.innerWidth - Math.max(rect.width, 250) - 8
          )
        ),
        width: Math.max(rect.width, 250),
      });
    };
    updatePosition();
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        (!portalPopoverRef.current || !portalPopoverRef.current.contains(target))
      ) {
        setPopoverOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [popoverOpen]);

  const hasTemp = (temp ?? 0) > 0;
  const vitalVariantClass =
    glossaryTerm === "PV"
      ? "vera-vital-pv"
      : glossaryTerm === "SAN"
      ? "vera-vital-san"
      : glossaryTerm === "PE"
      ? "vera-vital-pe"
      : glossaryTerm === "PD"
      ? "vera-vital-pd"
      : "";

  const alertCardClass =
    alertTone === "critical-pv"
      ? "border-red-500/90 bg-red-950/25 shadow-[0_0_18px_-4px_rgba(239,68,68,0.45)] vera-critical-pulse"
      : alertTone === "warning-pv"
      ? "border-red-500/70 bg-red-950/15"
      : alertTone === "critical-mental"
      ? "border-purple-500/90 bg-purple-950/25 shadow-[0_0_18px_-4px_rgba(168,85,247,0.45)] vera-critical-pulse"
      : alertTone === "warning-mental"
      ? "border-cyan-400/65 bg-purple-950/15"
      : "border-white/10 bg-[#0C0C10]/95";

  const alertBadgeClass =
    alertTone === "critical-pv"
      ? "border-red-500/70 bg-red-600/25 text-red-200 font-bold"
      : alertTone === "warning-pv"
      ? "border-red-500/50 bg-red-500/15 text-red-300 font-semibold"
      : alertTone === "critical-mental"
      ? "border-purple-400/75 bg-purple-600/25 text-purple-200 font-bold"
      : alertTone === "warning-mental"
      ? "border-cyan-400/55 bg-cyan-500/15 text-cyan-200 font-semibold"
      : "border-amber-500/35 bg-amber-500/10 text-amber-300";

  return (
    <div
      ref={popoverRef}
      className={cn(
        "vera-vital-card relative rounded-[3px] border px-3.5 py-2.5 space-y-2 transition-colors duration-200",
        alertCardClass,
        vitalVariantClass
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {Icon && <Icon className={cn("h-3.5 w-3.5 shrink-0", accentClass)} />}
          <span
            className={cn(
              "font-display text-xs font-bold uppercase tracking-wider",
              accentClass
            )}
          >
            {glossaryTerm ? (
              <TermTooltip term={glossaryTerm} label={label} showIcon={false} />
            ) : (
              label
            )}
          </span>
          {alertBadge && (
            <span
              className={cn(
                "rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider leading-none",
                alertBadgeClass
              )}
            >
              {alertBadge}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="inline-flex items-center rounded-md border border-white/10 bg-[#121218] p-0.5">
            <button
              type="button"
              onClick={() => onAdjust(-1)}
              className="flex h-6 w-6 items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 transition-colors"
              title={`Diminuir 1 ${label}`}
              aria-label={`Diminuir 1 ${label}`}
            >
              <Minus className="h-3 w-3" />
            </button>

            <button
              type="button"
              onClick={() => setPopoverOpen((v) => !v)}
              title="Clique para ajustes rápidos (-5 / +5) ou editar máximo"
              className="px-2 py-0.5 font-mono text-sm font-bold text-zinc-100 hover:text-white tabular-nums transition-colors"
            >
              <span>{current}</span>
              <span className="mx-1 text-zinc-500 font-normal">/</span>
              <span className="text-zinc-300 font-semibold">{max}</span>
              {hasTemp && (
                <span className="ml-1 text-xs font-semibold text-emerald-400">
                  +{temp}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onAdjust(1)}
              className="flex h-6 w-6 items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 transition-colors"
              title={`Aumentar 1 ${label}`}
              aria-label={`Aumentar 1 ${label}`}
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          {onSetTemp && (
            <button
              type="button"
              onClick={() => setShowTempInput((v) => !v)}
              title="Pontos temporários"
              className={cn(
                "h-7 rounded-md border px-1.5 font-mono text-[10px] font-medium transition-colors",
                hasTemp || showTempInput
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                  : "border-white/10 bg-[#121218] text-zinc-400 hover:text-zinc-200"
              )}
            >
              {hasTemp ? `TMP +${temp}` : "+TMP"}
            </button>
          )}
        </div>
      </div>

      <div className="vera-vital-track h-2.5 w-full rounded-full bg-zinc-900 overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-200",
            barColor
          )}
          style={{ width: `${pct}%` }}
        />
      </div>

      {onSetTemp && showTempInput && (
        <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
          <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
            {label} Temporário
          </span>
          <div className="flex items-center gap-1">
            <NumericInput
              min={0}
              value={temp ?? 0}
              onValueChange={(val) => onSetTemp(Math.max(0, val))}
              aria-label={`${label} temporário`}
              className="h-6 w-14 rounded bg-zinc-950 border border-white/15 px-1.5 font-mono text-xs font-semibold text-emerald-300 text-center focus:outline-none tabular-nums"
            />
            {(temp ?? 0) > 0 && (
              <button
                type="button"
                onClick={() => {
                  onSetTemp(0);
                  setShowTempInput(false);
                }}
                className="rounded px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 hover:text-red-300"
              >
                Zerar
              </button>
            )}
          </div>
        </div>
      )}

      {popoverOpen &&
        popoverCoords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={portalPopoverRef}
            style={{
              top: popoverCoords.top,
              left: popoverCoords.left,
              width: popoverCoords.width,
            }}
            className="fixed z-[110] rounded-lg border border-white/20 bg-[#121218] p-3 shadow-2xl space-y-2.5 text-[#F4F4F5]"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                Ajuste Rápido de {label}
              </span>
              <button
                type="button"
                onClick={() => setPopoverOpen(false)}
                className="text-zinc-400 hover:text-zinc-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {[-5, -1, 1, 5].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => onAdjust(delta)}
                  className="rounded border border-white/10 bg-zinc-950 py-1 font-mono text-xs font-semibold text-zinc-200 hover:border-white/25 hover:bg-zinc-900 transition-colors"
                >
                  {delta > 0 ? `+${delta}` : delta}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-white/10 text-xs">
              <div>
                <label className="font-mono text-[10px] text-zinc-400 block mb-1">
                  Valor Atual
                </label>
                <NumericInput
                  value={current}
                  onValueChange={(val) => onSetCurrent(Math.max(0, val))}
                  aria-label={`${label} atual`}
                  className="h-7 w-full rounded bg-zinc-950 border border-white/15 px-2 font-mono text-xs font-bold text-zinc-100 text-center"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-mono text-[10px] text-zinc-400">
                    Máximo
                  </label>
                  <button
                    type="button"
                    onClick={onToggleAuto}
                    className="inline-flex items-center gap-0.5 font-mono text-[9px] text-zinc-400 hover:text-zinc-100"
                    title={
                      autoCalc
                        ? "Cálculo automático ativo — clique para editar manualmente"
                        : "Máximo manual — clique para voltar ao automático"
                    }
                  >
                    {autoCalc ? (
                      <>
                        <Lock className="h-2.5 w-2.5" /> Auto
                      </>
                    ) : (
                      <>
                        <Unlock className="h-2.5 w-2.5 text-amber-300" /> Manual
                      </>
                    )}
                  </button>
                </div>
                {autoCalc ? (
                  <div className="h-7 flex items-center justify-center rounded border border-white/10 bg-zinc-950/60 font-mono text-xs font-semibold text-zinc-400">
                    {max}
                  </div>
                ) : (
                  <NumericInput
                    min={1}
                    fallback={1}
                    value={max}
                    onValueChange={(val) => onSetMaxOverride(Math.max(1, val))}
                    aria-label={`${label} máximo manual`}
                    className="h-7 w-full rounded bg-zinc-950 border border-amber-500/40 px-2 font-mono text-xs font-bold text-zinc-100 text-center"
                  />
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export function LeftColumn({
  agent,
  onUpdate,
  onRollAttribute,
}: {
  agent: Agent;
  onUpdate: (updater: (prev: Agent) => Agent) => void;
  onRollAttribute: (key: AttributeKey) => void;
}) {
  const { setQuickRollerOpen } = useAppStore();
  const [newResType, setNewResType] = useState("Balístico");
  const [newResVal, setNewResVal] = useState(5);

  const [condPopoverOpen, setCondPopoverOpen] = useState(false);
  const [conditionSearch, setConditionSearch] = useState("");
  const [conditionCategory, setConditionCategory] = useState("Todas");
  const [rdPopoverOpen, setRdPopoverOpen] = useState(false);
  const [defAdjustOpen, setDefAdjustOpen] = useState(false);
  const [sheetEditor, setSheetEditor] = useState<"defense" | "peTurno" | null>(null);
  const [sheetEditorCoords, setSheetEditorCoords] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);
  const [condCoords, setCondCoords] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);
  const [rdCoords, setRdCoords] = useState<{
    top: number;
    left: number;
    width: number;
  } | null>(null);

  const condRef = useRef<HTMLDivElement>(null);
  const condPortalRef = useRef<HTMLDivElement>(null);
  const rdRef = useRef<HTMLDivElement>(null);
  const rdPortalRef = useRef<HTMLDivElement>(null);
  const defenseEditTriggerRef = useRef<HTMLButtonElement>(null);
  const peTurnoEditTriggerRef = useRef<HTMLButtonElement>(null);
  const sheetEditorPortalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!condPopoverOpen && !rdPopoverOpen) return;
    const updatePositions = () => {
      if (condPopoverOpen && condRef.current) {
        const rect = condRef.current.getBoundingClientRect();
        setCondCoords({
          top: rect.top + 32,
          left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)),
          width: rect.width,
        });
      }
      if (rdPopoverOpen && rdRef.current) {
        const rect = rdRef.current.getBoundingClientRect();
        setRdCoords({
          top: rect.top + 36,
          left: Math.max(8, Math.min(rect.left, window.innerWidth - rect.width - 8)),
          width: rect.width,
        });
      }
    };
    updatePositions();
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        condPopoverOpen &&
        condRef.current &&
        !condRef.current.contains(target) &&
        (!condPortalRef.current || !condPortalRef.current.contains(target))
      ) {
        setCondPopoverOpen(false);
      }
      if (
        rdPopoverOpen &&
        rdRef.current &&
        !rdRef.current.contains(target) &&
        (!rdPortalRef.current || !rdPortalRef.current.contains(target))
      ) {
        setRdPopoverOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("scroll", updatePositions, true);
    window.addEventListener("resize", updatePositions);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("scroll", updatePositions, true);
      window.removeEventListener("resize", updatePositions);
    };
  }, [condPopoverOpen, rdPopoverOpen]);

  useEffect(() => {
    if (!sheetEditor) return;
    const updatePosition = () => {
      const trigger =
        sheetEditor === "defense"
          ? defenseEditTriggerRef.current
          : peTurnoEditTriggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const width = Math.min(360, window.innerWidth - 16);
      const estimatedHeight = sheetEditor === "defense" ? 450 : 300;
      let top = rect.bottom + 6;
      if (top + estimatedHeight > window.innerHeight) {
        top = Math.max(8, rect.top - estimatedHeight - 6);
      }
      setSheetEditorCoords({
        top,
        left: Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8)),
        width,
      });
    };
    updatePosition();
    const handleOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const trigger =
        sheetEditor === "defense"
          ? defenseEditTriggerRef.current
          : peTurnoEditTriggerRef.current;
      if (
        trigger &&
        !trigger.contains(target) &&
        !sheetEditorPortalRef.current?.contains(target)
      ) {
        setSheetEditor(null);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSheetEditor(null);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [sheetEditor]);

  const vitals = getAgentEffectiveVitals(agent);
  const combat = calculateCombatStats(agent);
  const originDef = getOriginById(agent.originId);
  const morrendoMaxTurns =
    3 + (originDef?.efeitosPassivos?.rodadasMorrendoExtra ?? 0);
  const enlouquecendoMaxTurns =
    originDef?.efeitosPassivos?.rodadasMorrendoExtra &&
    agent.affinityElement === "Morte"
      ? 3 + originDef.efeitosPassivos.rodadasMorrendoExtra
      : 3;
  const originBloodRd = (() => {
    const rd = originDef?.efeitosPassivos?.rdSangueEscalonavel;
    if (!rd) return 0;
    if (agent.affinityElement === "Sangue") return rd.afinidade;
    if (rd.nex25 !== undefined && agent.nex >= 25) return rd.nex25;
    return rd.base;
  })();
  const desorientadoDef = COMMUNITY_CONDITIONS.find(
    (c) => c.id === "gc1_desorientado"
  );
  const load = calculateLoadAndCategories({
    forAttr: agent.attributes.FOR,
    patente: agent.patente,
    inventory: agent.inventory,
    extraCapacityBonus: getTrailCarryBonus(agent),
    organization: agent.organization,
  });

  const autoConds = evaluateVitalConditions({
    currentPv: agent.status.pv.current,
    maxPv: vitals.maxPv,
    currentSan: agent.status.san.current,
    maxSan: vitals.maxSan,
    usingPd: vitals.usingPd,
  });

  const legacyConditionActive: Record<string, boolean> = {
    cond_01: Boolean(agent.status.machucado || autoConds.machucado),
    cond_02: Boolean(agent.status.perturbado || autoConds.perturbado),
    cond_03: Boolean(agent.status.morrendo),
    cond_04: Boolean(agent.status.enlouquecendo),
    cond_39: Boolean(agent.status.vulneravel),
    cond_34: Boolean(agent.status.desorientado),
  };
  const conditionTone: Record<string, string> = {
    Vitais: "border-rose-500/40 bg-rose-500/10 text-rose-300",
    Medo: "border-violet-500/40 bg-violet-500/10 text-violet-300",
    Mentais: "border-sky-500/40 bg-sky-500/10 text-sky-300",
    Paralisia: "border-amber-500/40 bg-amber-500/10 text-amber-300",
    "Fadiga & Físicas": "border-orange-500/40 bg-orange-500/10 text-orange-300",
    Sentidos: "border-cyan-500/40 bg-cyan-500/10 text-cyan-300",
    Combate: "border-red-500/40 bg-red-500/10 text-red-300",
  };
  const conditionOptions = CONDITIONS.map((condition) => ({
    key: condition.id,
    label: condition.nome,
    shortDesc: condition.resumoCurto,
    active: Boolean(agent.status.conditions?.includes(condition.id) || legacyConditionActive[condition.id]),
    cls: conditionTone[condition.categoria],
  }));
  const activeConditionIds = new Set(conditionOptions.filter((c) => c.active).map((c) => c.key));

  const activeConditions = conditionOptions.filter((c) => c.active);
  const customEffects = agent.status.customEffects ?? [];

  const removeCustomEffect = (effectId: string) => {
    onUpdate((prev) => ({
      ...prev,
      status: {
        ...prev.status,
        customEffects: (prev.status.customEffects ?? []).filter(
          (ef) => ef.id !== effectId
        ),
      },
    }));
  };

  const toggleCondition = (
    key: string,
    checked: boolean
  ) => {
    onUpdate((prev) => ({
      ...prev,
      status: {
        ...prev.status,
        conditions: checked
          ? [...new Set([...(prev.status.conditions ?? []), key])]
          : (prev.status.conditions ?? []).filter((id) => id !== key),
        ...(key === "cond_03" ? { morrendo: checked } : {}),
        ...(key === "cond_04" ? { enlouquecendo: checked } : {}),
        ...(key === "cond_39" ? { vulneravel: checked } : {}),
        ...(key === "cond_34" ? { desorientado: checked } : {}),
        ...(key === "cond_03" && !checked ? { morrendoTurns: 0 } : {}),
        ...(key === "cond_04" && !checked
          ? { enlouquecendoTurns: 0 }
          : {}),
      },
    }));
  };

  const addResistance = () => {
    if (!newResType.trim()) return;
    onUpdate((prev) => ({
      ...prev,
      defense: {
        ...prev.defense,
        resistances: {
          ...prev.defense.resistances,
          [newResType.trim()]: newResVal,
        },
      },
    }));
  };

  const removeResistance = (key: string) => {
    onUpdate((prev) => {
      const copy = { ...prev.defense.resistances };
      delete copy[key];
      return {
        ...prev,
        defense: { ...prev.defense, resistances: copy },
      };
    });
  };

  const resistanceEntries = Object.entries(agent.defense.resistances);
  const hasManualDefAdjustments =
    agent.defense.protectionBonus !== 0 ||
    (agent.defense.abilityBonus ?? 0) + agent.defense.otherBonus !== 0 ||
    (Number(agent.defense.defenseBonus) || 0) !== 0 ||
    agent.defense.manualOverride != null ||
    (Number(agent.defense.blockBonus) || 0) !== 0 ||
    (Number(agent.defense.dodgeBonus) || 0) !== 0 ||
    Boolean(agent.defense.allowManualDodge) ||
    agent.defense.displacement !== 9;

  const effectiveDisplacement = Math.max(
    1,
    (Number(agent.defense.displacement) || 9) +
      Number(load.overloadDisplacementPenalty)
  );
  const movementIsZero = ["cond_14", "cond_17", "cond_19"].some((id) => activeConditionIds.has(id));
  const movementIsDown = ["cond_18", "cond_16", "cond_26", "cond_31"].some((id) => activeConditionIds.has(id));
  const conditionDisplacement = movementIsZero ? 0 : activeConditionIds.has("cond_15") ? 1.5 : movementIsDown ? Math.floor(effectiveDisplacement / 3) * 1.5 : effectiveDisplacement;
  const incapacitatingDefensePenalty = ["cond_37", "cond_36", "cond_19"].some((id) => activeConditionIds.has(id)) ? -10 : ["cond_08", "cond_14", "cond_31", "cond_35", "cond_38"].some((id) => activeConditionIds.has(id)) ? -5 : 0;
  const conditionDefensePenalty = incapacitatingDefensePenalty + (activeConditionIds.has("cond_39") ? -2 : 0) + (activeConditionIds.has("cond_34") ? -3 : 0);
  const squaresCount = Math.floor(conditionDisplacement / 1.5);
  const extraDefBonus =
    Number(combat.shieldBonus) +
    Number(combat.accessoryBonus) +
    (Number(agent.defense.abilityBonus) || 0) +
    (Number(agent.defense.otherBonus) || 0) +
    (Number(agent.defense.defenseBonus) || 0);
  const peTurnoBonus =
    (Number(originDef?.efeitosPassivos?.limitePeBonus) || 0) +
    (Number(agent.peTurnoBonus) || 0);
  const peTurnoBreakdown =
    agent.peTurnoOverride !== null && agent.peTurnoOverride !== undefined
      ? `Valor fixo ${Number(vitals.peLimit) || 0}`
      : `Base ${Number(vitals.basePeLimitForDt) || 0} + bônus ${peTurnoBonus > 0 ? "+" : ""}${peTurnoBonus}`;

  const pdPool = agent.status.pd ?? {
    current: vitals.maxPd,
    temp: 0,
    maxOverride: null,
    autoCalc: true,
  };

  return (
    <div className="space-y-3.5">
      {/* 1. Pentagrama de Atributos + Rodapé integrado (NEX | PE/TURNO | DESL.) */}
      <AttributePentagram
        attributes={agent.attributes}
        onRollAttribute={onRollAttribute}
        onChangeAttribute={(key, val) =>
          onUpdate((prev) => ({
            ...prev,
            attributes: { ...prev.attributes, [key]: Number(val) || 0 },
          }))
        }
        footer={
          <div className="grid grid-cols-3 divide-x divide-slate-700/50">
            {/* Coluna 1: NEX / Estágio */}
            <div className="px-1.5 py-1 text-center">
              <div className="rounded-lg px-1 py-1 hover:bg-white/[0.03] transition-colors">
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 whitespace-nowrap flex items-center justify-center gap-1">
                  {agent.classId === "sobrevivente" ? (
                    "ESTÁGIO"
                  ) : (
                    <TermTooltip term="NEX" label="NEX" showIcon={false} />
                  )}
                </span>
                <div className="text-xl font-bold font-mono text-slate-100 leading-tight mt-1 tabular-nums">
                  {agent.classId === "sobrevivente"
                    ? `Est. ${agent.stage ?? 1}`
                    : `${agent.nex}%`}
                </div>
              </div>
            </div>

            {/* Coluna 2: PE / TURNO (editável via Portal z-[100]) */}
            <div className="px-1.5 py-1 text-center">
              <button
                ref={peTurnoEditTriggerRef}
                type="button"
                onClick={() =>
                  setSheetEditor((current) =>
                    current === "peTurno" ? null : "peTurno"
                  )
                }
                aria-label="Editar limite de PE por turno"
                title={`${peTurnoBreakdown} — Clique para editar`}
                className="group w-full rounded-lg px-1 py-1 text-center hover:bg-white/[0.03] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-amber-400/60"
              >
                <span className="text-[11px] font-medium uppercase tracking-wider text-amber-300/90 whitespace-nowrap flex items-center justify-center gap-1">
                  <span>{vitals.usingPd ? "PD / TURNO" : "PE / TURNO"}</span>
                  <Pencil className="h-2.5 w-2.5 shrink-0 opacity-60 transition-opacity group-hover:opacity-100" />
                </span>
                <div className="text-xl font-bold font-mono text-amber-300 leading-tight mt-1 tabular-nums">
                  {vitals.peLimit}
                </div>
                <span
                  className={cn(
                    "block truncate font-mono text-[10px] leading-tight mt-0.5",
                    agent.peTurnoOverride !== null &&
                      agent.peTurnoOverride !== undefined
                      ? "text-amber-400/80"
                      : peTurnoBonus !== 0
                        ? "text-amber-400/80"
                        : "text-slate-500"
                  )}
                >
                  {agent.peTurnoOverride !== null &&
                  agent.peTurnoOverride !== undefined
                    ? `Fixo (${Number(vitals.peLimit) || 0})`
                    : peTurnoBonus !== 0
                      ? `Base ${Number(vitals.basePeLimitForDt) || 0} ${
                          peTurnoBonus > 0 ? `+ ${peTurnoBonus}` : peTurnoBonus
                        }`
                      : `Base ${Number(vitals.basePeLimitForDt) || 0}`}
                </span>
              </button>
            </div>

            {/* Coluna 3: DESL. */}
            <div className="px-1.5 py-1 text-center">
              <div
                className="rounded-lg px-1 py-1 hover:bg-white/[0.03] transition-colors"
                title={
                  load.isOverloaded
                    ? `Deslocamento reduzido em -3m por Sobrecarga (Base ${agent.defense.displacement}m)`
                    : `Deslocamento por ação de movimento: ${conditionDisplacement}m (${squaresCount} quadrados)`
                }
              >
                <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400 whitespace-nowrap flex items-center justify-center gap-1">
                  <Footprints className="h-3 w-3 shrink-0" />
                  <span>DESL.</span>
                </span>
                <div
                  className={cn(
                    "text-xl font-bold font-mono leading-tight mt-1 tabular-nums whitespace-nowrap",
                    load.isOverloaded ? "text-amber-300" : "text-slate-100"
                  )}
                >
                  {conditionDisplacement}m{" "}
                  <span className="text-xs text-slate-400 font-normal">
                    ({squaresCount}q)
                  </span>
                </div>
              </div>
            </div>
          </div>
        }
      />

      {/* 3. Barras Vitais Empilhadas e Limpas (VIDA / SANIDADE / ESFORÇO) */}
      <Card className="p-3.5 space-y-2.5">
        {(() => {
          const pvCur = Number(agent.status.pv.current) || 0;
          const pvMax = Number(vitals.maxPv) || 1;
          const pvState =
            pvCur <= 0
              ? { badge: "MORRENDO", tone: "critical-pv" as const }
              : pvCur <= Math.floor(pvMax / 2)
              ? { badge: "MACHUCADO", tone: "warning-pv" as const }
              : { badge: null, tone: null };
          return (
            <VitalStackBar
              label="VIDA (PV)"
              glossaryTerm="PV"
              icon={Heart}
              accentClass="text-rose-300"
              barColor="bg-rose-500/85"
              current={pvCur}
              temp={Number(agent.status.pv.temp) || 0}
              max={pvMax}
              autoCalc={agent.status.pv.autoCalc}
              alertBadge={pvState.badge}
              alertTone={pvState.tone}
          onAdjust={(delta) =>
            onUpdate((prev) => {
              const nextVal = Math.max(
                0,
                (Number(prev.status.pv.current) || 0) + delta
              );
              const maxPv = getAgentEffectiveVitals(prev).maxPv;
              return {
                ...prev,
                status: {
                  ...prev.status,
                  pv: { ...prev.status.pv, current: nextVal },
                  machucado: nextVal <= Math.floor(maxPv / 2),
                  morrendo: nextVal === 0 ? true : prev.status.morrendo,
                },
              };
            })
          }
          onSetCurrent={(val) =>
            onUpdate((prev) => ({
              ...prev,
              status: {
                ...prev.status,
                pv: { ...prev.status.pv, current: Math.max(0, Number(val) || 0) },
              },
            }))
          }
          onSetTemp={(val) =>
            onUpdate((prev) => ({
              ...prev,
              status: {
                ...prev.status,
                pv: { ...prev.status.pv, temp: Number(val) || 0 },
              },
            }))
          }
          onToggleAuto={() =>
            onUpdate((prev) => ({
              ...prev,
              status: {
                ...prev.status,
                pv: {
                  ...prev.status.pv,
                  autoCalc: !prev.status.pv.autoCalc,
                  maxOverride: prev.status.pv.maxOverride ?? vitals.maxPv,
                },
              },
            }))
          }
          onSetMaxOverride={(val) =>
            onUpdate((prev) => ({
              ...prev,
              status: {
                ...prev.status,
                pv: { ...prev.status.pv, maxOverride: Number(val) || 1 },
              },
            }))
          }
        />
          );
        })()}

        {vitals.usingPd ? (
          (() => {
            const pdCur = Number(pdPool.current) || 0;
            const pdMax = Number(vitals.maxPd) || 1;
            const pdState =
              pdCur <= 0
                ? { badge: "ESGOTADO", tone: "critical-mental" as const }
                : pdCur <= Math.floor(pdMax / 2)
                ? { badge: "ABALADO", tone: "warning-mental" as const }
                : { badge: null, tone: null };
            return (
              <VitalStackBar
                label="DETERMINAÇÃO (PD)"
                glossaryTerm="PD"
                icon={Sparkles}
                accentClass="text-violet-300"
                barColor="bg-violet-500/85"
                current={pdCur}
                temp={Number(pdPool.temp) || 0}
                max={pdMax}
                autoCalc={pdPool.autoCalc}
                alertBadge={pdState.badge}
                alertTone={pdState.tone}
            onAdjust={(delta) =>
              onUpdate((prev) => {
                const cur = prev.status.pd ?? pdPool;
                return {
                  ...prev,
                  status: {
                    ...prev.status,
                    pd: {
                      ...cur,
                      current: Math.max(0, (Number(cur.current) || 0) + delta),
                    },
                  },
                };
              })
            }
            onSetCurrent={(val) =>
              onUpdate((prev) => {
                const cur = prev.status.pd ?? pdPool;
                return {
                  ...prev,
                  status: {
                    ...prev.status,
                    pd: { ...cur, current: Math.max(0, Number(val) || 0) },
                  },
                };
              })
            }
            onSetTemp={(val) =>
              onUpdate((prev) => {
                const cur = prev.status.pd ?? pdPool;
                return {
                  ...prev,
                  status: {
                    ...prev.status,
                    pd: { ...cur, temp: Number(val) || 0 },
                  },
                };
              })
            }
            onToggleAuto={() =>
              onUpdate((prev) => {
                const cur = prev.status.pd ?? pdPool;
                return {
                  ...prev,
                  status: {
                    ...prev.status,
                    pd: {
                      ...cur,
                      autoCalc: !cur.autoCalc,
                      maxOverride: cur.maxOverride ?? vitals.maxPd,
                    },
                  },
                };
              })
            }
            onSetMaxOverride={(val) =>
              onUpdate((prev) => {
                const cur = prev.status.pd ?? pdPool;
                return {
                  ...prev,
                  status: {
                    ...prev.status,
                    pd: { ...cur, maxOverride: Number(val) || 1 },
                  },
                };
              })
            }
          />
            );
          })()
        ) : (
          <>
            {(() => {
              const sanCur = Number(agent.status.san.current) || 0;
              const sanMax = Number(vitals.maxSan) || 1;
              const sanState =
                sanCur <= 0
                  ? { badge: "ENLOUQUECENDO", tone: "critical-mental" as const }
                  : sanCur <= Math.floor(sanMax / 2)
                  ? { badge: "PERTURBADO", tone: "warning-mental" as const }
                  : { badge: null, tone: null };
              return (
                <VitalStackBar
                  label="SANIDADE (SAN)"
                  glossaryTerm="SAN"
                  icon={Brain}
                  accentClass="text-sky-300"
                  barColor="bg-sky-500/85"
                  current={sanCur}
                  max={sanMax}
                  autoCalc={agent.status.san.autoCalc}
                  alertBadge={sanState.badge}
                  alertTone={sanState.tone}
              onAdjust={(delta) =>
                onUpdate((prev) => {
                  const nextVal = Math.max(
                    0,
                    (Number(prev.status.san.current) || 0) + delta
                  );
                  const maxSan = getAgentEffectiveVitals(prev).maxSan;
                  return {
                    ...prev,
                    status: {
                      ...prev.status,
                      san: { ...prev.status.san, current: nextVal },
                      perturbado: nextVal <= Math.floor(maxSan / 2),
                      enlouquecendo:
                        nextVal === 0 ? true : prev.status.enlouquecendo,
                    },
                  };
                })
              }
              onSetCurrent={(val) =>
                onUpdate((prev) => ({
                  ...prev,
                  status: {
                    ...prev.status,
                    san: {
                      ...prev.status.san,
                      current: Math.max(0, Number(val) || 0),
                    },
                  },
                }))
              }
              onToggleAuto={() =>
                onUpdate((prev) => ({
                  ...prev,
                  status: {
                    ...prev.status,
                    san: {
                      ...prev.status.san,
                      autoCalc: !prev.status.san.autoCalc,
                      maxOverride: prev.status.san.maxOverride ?? vitals.maxSan,
                    },
                  },
                }))
              }
              onSetMaxOverride={(val) =>
                onUpdate((prev) => ({
                  ...prev,
                  status: {
                    ...prev.status,
                    san: { ...prev.status.san, maxOverride: Number(val) || 1 },
                  },
                }))
              }
            />
              );
            })()}

            <VitalStackBar
              label="ESFORÇO (PE)"
              glossaryTerm="PE"
              icon={Zap}
              accentClass="text-amber-300"
              barColor="bg-amber-500/85"
              current={Number(agent.status.pe.current) || 0}
              temp={Number(agent.status.pe.temp) || 0}
              max={Number(vitals.maxPe) || 1}
              autoCalc={agent.status.pe.autoCalc}
              onAdjust={(delta) =>
                onUpdate((prev) => ({
                  ...prev,
                  status: {
                    ...prev.status,
                    pe: {
                      ...prev.status.pe,
                      current: Math.max(
                        0,
                        (Number(prev.status.pe.current) || 0) + delta
                      ),
                    },
                  },
                }))
              }
              onSetCurrent={(val) =>
                onUpdate((prev) => ({
                  ...prev,
                  status: {
                    ...prev.status,
                    pe: {
                      ...prev.status.pe,
                      current: Math.max(0, Number(val) || 0),
                    },
                  },
                }))
              }
              onSetTemp={(val) =>
                onUpdate((prev) => ({
                  ...prev,
                  status: {
                    ...prev.status,
                    pe: { ...prev.status.pe, temp: Number(val) || 0 },
                  },
                }))
              }
              onToggleAuto={() =>
                onUpdate((prev) => ({
                  ...prev,
                  status: {
                    ...prev.status,
                    pe: {
                      ...prev.status.pe,
                      autoCalc: !prev.status.pe.autoCalc,
                      maxOverride: prev.status.pe.maxOverride ?? vitals.maxPe,
                    },
                  },
                }))
              }
              onSetMaxOverride={(val) =>
                onUpdate((prev) => ({
                  ...prev,
                  status: {
                    ...prev.status,
                    pe: { ...prev.status.pe, maxOverride: Number(val) || 1 },
                  },
                }))
              }
            />
          </>
        )}
      </Card>

      {/* 4. Bloco de Defesa & Reações: DEFESA em largura total no topo + BLOQUEIO (RD) e ESQUIVA simétricos embaixo */}
      <Card className="p-3.5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-[10px] font-mono font-semibold uppercase tracking-widest text-[var(--text-muted)]">
            DEFESA &amp; REAÇÕES
          </span>
          <button
            ref={defenseEditTriggerRef}
            type="button"
            onClick={() =>
              setSheetEditor((current) =>
                current === "defense" ? null : "defense"
              )
            }
            aria-label="Editar Defesa, Bloqueio e Esquiva"
            title="Editar bônus e valores defensivos"
            className="inline-flex min-h-[30px] items-center gap-1.5 rounded-[3px] border border-transparent px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)] transition-colors hover:border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <Pencil className="h-3 w-3" />
            Editar
          </button>
        </div>

        {/* Bloco Superior — DEFESA (largura total) */}
        <div className="flex items-center justify-between gap-3 rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 font-display text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
              <Shield className="h-3.5 w-3.5 shrink-0 text-[var(--text-body)]" />
              <TermTooltip term="Defesa" label="DEFESA" showIcon={false} />
            </div>
            <p className="mt-1 font-mono text-xs leading-snug text-[var(--text-body)] tabular-nums break-words">
              10 + AGI ({Number(agent.attributes.AGI) || 0})
              {combat.protectionBonus !== 0 &&
                ` + Prot (${combat.protectionBonus})`}
              {extraDefBonus !== 0 &&
                ` + Outros (${extraDefBonus > 0 ? "+" : ""}${extraDefBonus})`}
              {agent.defense.manualOverride != null &&
                ` · Override (${Number(agent.defense.manualOverride) || 0})`}
              {conditionDefensePenalty !== 0 &&
                ` · Condições (${conditionDefensePenalty})`}
            </p>
          </div>

          <div className="flex h-[52px] min-w-[60px] shrink-0 items-center justify-center rounded-[3px] border border-[var(--border-hover)] bg-[var(--bg-elevated)] px-3">
            <span className="font-display text-3xl font-bold leading-none text-[var(--text-primary)] tabular-nums whitespace-nowrap">
              {Number(combat.defense) + conditionDefensePenalty}
            </span>
          </div>
        </div>

        {/* Linha Inferior — BLOQUEIO e ESQUIVA lado a lado */}
        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          <div
            className={cn(
              "min-w-0 flex flex-col justify-between rounded-[3px] border border-[var(--border-subtle)] border-t-2 border-t-amber-500/65 bg-[var(--bg-base)] p-3 transition-colors hover:border-amber-500/40",
              !combat.canBlock && "opacity-60"
            )}
            title={
              combat.canBlock
                ? `Bloqueio: Reduz o dano de um ataque corpo a corpo em RD ${combat.blockRd} (igual ao seu bônus de Fortitude)`
                : "Bloqueio: Requer ser treinado na perícia Fortitude"
            }
          >
            <span className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold uppercase tracking-wider text-amber-400">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
              <TermTooltip
                term="Bloqueio"
                label="BLOQUEIO"
                showIcon={false}
              />
            </span>

            <div className="mt-2.5 flex items-baseline gap-1.5 whitespace-nowrap">
              {combat.canBlock ? (
                <>
                  <span className="font-mono text-xs font-semibold uppercase text-amber-400 opacity-85">
                    RD
                  </span>
                  <span className="font-display text-2xl font-bold leading-none text-[var(--text-primary)] tabular-nums">
                    {Number(combat.blockRd)}
                  </span>
                </>
              ) : (
                <span className="font-display text-2xl font-bold leading-none text-[var(--text-muted)] tabular-nums">
                  —
                </span>
              )}
            </div>

            <span className="mt-2 block truncate font-mono text-[11px] text-[var(--text-muted)]">
              {combat.canBlock ? "Fortitude (RD)" : "Req. Fortitude"}
            </span>
          </div>

          <div
            className={cn(
              "min-w-0 flex flex-col justify-between rounded-[3px] border border-[var(--border-subtle)] border-t-2 border-t-emerald-500/65 bg-[var(--bg-base)] p-3 transition-colors hover:border-emerald-500/40",
              !combat.canDodge && "opacity-60"
            )}
            title={
              combat.canDodge
                ? `Esquiva = Defesa (${Number(combat.defense)}) + Reflexos (${Number(combat.dodge) - Number(combat.defense)}) = ${Number(combat.dodge)}`
                : "Esquiva: Requer ser treinado na perícia Reflexos"
            }
          >
            <span className="inline-flex items-center gap-1.5 font-display text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              <Wind className="h-3.5 w-3.5 shrink-0" />
              <TermTooltip term="Esquiva" label="ESQUIVA" showIcon={false} />
            </span>

            <div className="mt-2.5 flex items-baseline gap-1.5 whitespace-nowrap">
              <span
                className={cn(
                  "font-display text-2xl font-bold leading-none tabular-nums",
                  combat.canDodge
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-muted)]"
                )}
              >
                {combat.canDodge ? Number(combat.dodge) : "—"}
              </span>
            </div>

            <span className="mt-2 block truncate font-mono text-[11px] text-[var(--text-muted)]">
              {combat.canDodge ? "Def + Reflexos" : "Req. Reflexos"}
            </span>
          </div>
        </div>
      </Card>

      {/* 5. Botão de Destaque para Perícias (abre a aba Perícias no container principal da direita) */}

      {/* Card 2: Condições e Resistências sob demanda (Progressive Disclosure) */}
      {sheetEditor && sheetEditorCoords && typeof document !== "undefined" &&
        createPortal(
          <div
            ref={sheetEditorPortalRef}
            style={sheetEditorCoords}
            role="dialog"
            aria-label={sheetEditor === "defense" ? "Editar defesas" : "Editar limite de PE por turno"}
            className="fixed z-[100] max-h-[calc(100vh-16px)] overflow-y-auto rounded-lg border border-white/20 bg-[#121218] p-3 shadow-2xl space-y-3 text-[#F4F4F5]"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-300">
                {sheetEditor === "defense" ? "Ajustes defensivos" : "Limite de PE por turno"}
              </span>
              <button
                type="button"
                onClick={() => setSheetEditor(null)}
                aria-label="Fechar edição"
                className="rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {sheetEditor === "defense" ? (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <label className="font-mono text-[10px] text-zinc-400">
                    Defesa (Outros / Bônus)
                    <Input
                      type="number"
                      value={Number(agent.defense.defenseBonus) || 0}
                      onChange={(event) => onUpdate((prev) => ({
                        ...prev,
                        defense: { ...prev.defense, defenseBonus: Number(event.target.value) || 0 },
                      }))}
                      aria-label="Bônus extra de Defesa"
                      className="mt-1 h-8 w-full font-mono text-sm text-zinc-100"
                    />
                  </label>
                  <label className="font-mono text-[10px] text-zinc-400">
                    Bloqueio (Bônus de RD)
                    <Input
                      type="number"
                      value={Number(agent.defense.blockBonus) || 0}
                      onChange={(event) => onUpdate((prev) => ({
                        ...prev,
                        defense: { ...prev.defense, blockBonus: Number(event.target.value) || 0 },
                      }))}
                      aria-label="Bônus de RD no Bloqueio"
                      className="mt-1 h-8 w-full font-mono text-sm text-zinc-100"
                    />
                  </label>
                  <label className="font-mono text-[10px] text-zinc-400">
                    Esquiva (Bônus)
                    <Input
                      type="number"
                      value={Number(agent.defense.dodgeBonus) || 0}
                      onChange={(event) => onUpdate((prev) => ({
                        ...prev,
                        defense: { ...prev.defense, dodgeBonus: Number(event.target.value) || 0 },
                      }))}
                      aria-label="Bônus de Esquiva"
                      className="mt-1 h-8 w-full font-mono text-sm text-zinc-100"
                    />
                  </label>
                  <label className="flex items-center gap-2 self-end rounded border border-white/10 bg-zinc-950/70 px-2 py-2 text-[10px] text-zinc-300">
                    <input
                      type="checkbox"
                      checked={Boolean(agent.defense.allowManualDodge)}
                      onChange={(event) => onUpdate((prev) => ({
                        ...prev,
                        defense: { ...prev.defense, allowManualDodge: event.target.checked },
                      }))}
                      aria-label="Permitir Esquiva sem treino em Reflexos"
                      className="accent-emerald-400"
                    />
                    Permitir Esquiva manual
                  </label>
                </div>

                <div className="space-y-2 border-t border-white/10 pt-2">
                  <label className="flex items-center gap-2 text-[11px] text-zinc-300">
                    <input
                      type="checkbox"
                      checked={agent.defense.manualOverride !== null && agent.defense.manualOverride !== undefined}
                      onChange={(event) => onUpdate((prev) => ({
                        ...prev,
                        defense: {
                          ...prev.defense,
                          manualOverride: event.target.checked ? Number(combat.defense) || 0 : null,
                        },
                      }))}
                      aria-label="Ativar valor fixo de Defesa"
                      className="accent-zinc-200"
                    />
                    Travar Defesa em um valor manual
                  </label>
                  <Input
                    type="number"
                    disabled={agent.defense.manualOverride === null || agent.defense.manualOverride === undefined}
                    value={(agent.defense.manualOverride ?? Number(combat.defense)) || 0}
                    onChange={(event) => onUpdate((prev) => ({
                      ...prev,
                      defense: { ...prev.defense, manualOverride: Number(event.target.value) || 0 },
                    }))}
                    aria-label="Valor manual de Defesa"
                    className="h-8 w-full font-mono text-sm text-zinc-100 disabled:opacity-50"
                  />
                </div>
                <p className="text-[10px] leading-relaxed text-zinc-500">
                  Os bônus extras são somados aos cálculos automáticos. O valor fixo substitui a Defesa calculada.
                </p>
              </>
            ) : (
              <>
                <label className="block font-mono text-[10px] text-zinc-400">
                  Bônus extra de PE / turno
                  <Input
                    type="number"
                    value={Number(agent.peTurnoBonus) || 0}
                    onChange={(event) => onUpdate((prev) => ({
                      ...prev,
                      peTurnoBonus: Number(event.target.value) || 0,
                    }))}
                    aria-label="Bônus extra de PE por turno"
                    className="mt-1 h-8 w-full font-mono text-sm text-zinc-100"
                  />
                </label>
                <label className="flex items-center gap-2 text-[11px] text-zinc-300">
                  <input
                    type="checkbox"
                    checked={agent.peTurnoOverride !== null && agent.peTurnoOverride !== undefined}
                    onChange={(event) => onUpdate((prev) => ({
                      ...prev,
                      peTurnoOverride: event.target.checked ? Number(vitals.peLimit) || 0 : null,
                    }))}
                    aria-label="Ativar valor fixo de PE por turno"
                    className="accent-amber-300"
                  />
                  Definir valor final manualmente
                </label>
                <Input
                  type="number"
                  min={0}
                  disabled={agent.peTurnoOverride === null || agent.peTurnoOverride === undefined}
                  value={(agent.peTurnoOverride ?? Number(vitals.peLimit)) || 0}
                  onChange={(event) => onUpdate((prev) => ({
                    ...prev,
                    peTurnoOverride: Number(event.target.value) || 0,
                  }))}
                  aria-label="Valor manual de PE por turno"
                  className="h-8 w-full font-mono text-sm text-zinc-100 disabled:opacity-50"
                />
                <p className="rounded border border-white/10 bg-zinc-950/70 px-2 py-1.5 font-mono text-[10px] text-amber-200/80">
                  {peTurnoBreakdown}
                </p>
              </>
            )}
          </div>,
          document.body
        )}

      <Card className="p-4 space-y-4">
        {/* Section A: Condições */}
        <div ref={condRef} className="relative space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-display text-xs font-bold uppercase tracking-wider text-zinc-200">
              Condições
            </span>
            <button
              type="button"
              onClick={() => setCondPopoverOpen(true)}
              className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#14141A] px-2 py-1 text-xs font-medium text-zinc-300 hover:border-white/25 hover:text-white transition-colors"
            >
              <Plus className="h-3 w-3" />
              <span>Condição</span>
            </button>
          </div>

          {/* Active Condition Badges */}
          <div className="flex flex-wrap gap-1.5">
            {activeConditions.length === 0 &&
            customEffects.length === 0 &&
            !load.isOverloaded ? (
              <span className="text-xs text-zinc-500">
                Nenhuma condição ativa
              </span>
            ) : (
              <>
                {activeConditions.map((cond) => (
                  <span
                    key={cond.key}
                    title={CONDITIONS.find((item) => item.id === cond.key)?.descricaoCompleta ?? cond.shortDesc}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium",
                      cond.cls
                    )}
                  >
                    <AlertOctagon className="h-3 w-3 shrink-0" />
                    <span>{cond.label}</span>
                    <button
                      type="button"
                      onClick={() => toggleCondition(cond.key, false)}
                      className="opacity-70 hover:opacity-100 ml-0.5"
                      title={`Remover ${cond.label}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}

                {customEffects.map((ef) => {
                  const elemBadge = ef.element
                    ? ELEMENT_STYLES[ef.element]?.badge
                    : null;
                  return (
                    <span
                      key={ef.id}
                      title={ef.description || ef.label}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-[3px] border px-2 py-1 text-[11px] font-medium",
                        elemBadge ||
                          "border-[#3E3E4B] bg-[#1B1B21] text-[#ECECEF]"
                      )}
                    >
                      <Sparkles className="h-3 w-3 shrink-0" />
                      <span>{ef.label}</span>
                      <button
                        type="button"
                        onClick={() => removeCustomEffect(ef.id)}
                        className="opacity-70 hover:opacity-100 ml-0.5"
                        title={`Remover ${ef.label}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  );
                })}

                {load.isOverloaded && (
                  <span
                    className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/40 bg-rose-500/10 px-2 py-1 text-xs font-medium text-rose-300"
                    title="Sobrecarregado: -5 Defesa, -5 perícias de carga, -3m deslocamento"
                  >
                    <AlertOctagon className="h-3 w-3 shrink-0" />
                    <span>Sobrecarregado</span>
                  </span>
                )}
              </>
            )}
          </div>

          {/* Contadores de Rodadas de Morrendo / Enlouquecendo (quando ativos) */}
          {(agent.status.morrendo || agent.status.enlouquecendo) && (
            <div className="rounded-md border border-rose-500/30 bg-rose-500/5 p-2.5 space-y-2 font-mono text-[11px]">
              {agent.status.morrendo && (
                <div className="flex items-center justify-between">
                  <span className="text-rose-300 font-semibold">
                    Morrendo ({morrendoMaxTurns} rodadas)
                  </span>
                  <div className="flex gap-1">
                    {Array.from(
                      { length: morrendoMaxTurns },
                      (_, i) => i + 1
                    ).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() =>
                          onUpdate((prev) => ({
                            ...prev,
                            status: {
                              ...prev.status,
                              morrendoTurns:
                                prev.status.morrendoTurns === t ? t - 1 : t,
                            },
                          }))
                        }
                        className={cn(
                          "h-5 w-5 rounded border font-bold transition-colors",
                          (agent.status.morrendoTurns ?? 0) >= t
                            ? "border-rose-400 bg-rose-600 text-white"
                            : "border-white/15 bg-zinc-950 text-zinc-500"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {agent.status.enlouquecendo && (
                <div className="flex items-center justify-between">
                  <span className="text-purple-300 font-semibold">
                    Enlouquecendo ({enlouquecendoMaxTurns} rodadas)
                  </span>
                  <div className="flex gap-1">
                    {Array.from(
                      { length: enlouquecendoMaxTurns },
                      (_, i) => i + 1
                    ).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() =>
                          onUpdate((prev) => ({
                            ...prev,
                            status: {
                              ...prev.status,
                              enlouquecendoTurns:
                                prev.status.enlouquecendoTurns === t
                                  ? t - 1
                                  : t,
                            },
                          }))
                        }
                        className={cn(
                          "h-5 w-5 rounded border font-bold transition-colors",
                          (agent.status.enlouquecendoTurns ?? 0) >= t
                            ? "border-purple-400 bg-purple-600 text-white"
                            : "border-white/15 bg-zinc-950 text-zinc-500"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Modal via Portal: Marcar/Desmarcar Condições */}
          {condPopoverOpen && typeof document !== "undefined" &&
            createPortal(
              <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-0 lg:p-4 overscroll-contain" onMouseDown={(e) => { if (e.target === e.currentTarget) setCondPopoverOpen(false); }}>
                <div ref={condPortalRef} role="dialog" aria-modal="true" aria-label="Condições do agente" className="flex h-[100dvh] lg:h-auto lg:max-h-[85vh] w-full max-w-full lg:max-w-2xl flex-col min-h-0 overflow-hidden rounded-none lg:rounded-xl border-0 lg:border border-white/20 bg-[#121218] text-[#F4F4F5] shadow-2xl overscroll-contain">
                  <div className="vera-modal-header shrink-0 flex items-center justify-between border-b border-white/10 px-3.5 py-2.5 lg:p-4">
                    <div><h2 className="font-display text-sm font-semibold">Condições</h2><p className="vera-modal-desc hidden lg:block text-xs text-zinc-400">Marque as condições ativas do agente.</p></div>
                    <button type="button" onClick={() => setCondPopoverOpen(false)} aria-label="Fechar condições" className="rounded-md p-1.5 text-zinc-400 hover:bg-white/10 touch-manipulation"><X className="h-4 w-4" /></button>
                  </div>
                  <div className="vera-modal-filters shrink-0 space-y-2 lg:space-y-3 border-b border-white/10 px-3 py-2 lg:p-4">
                    <Input value={conditionSearch} onChange={(e) => setConditionSearch(e.target.value)} placeholder="Buscar condição ou efeito..." aria-label="Buscar condição ou efeito" className="h-8 lg:h-9 text-xs" />
                    <div className="flex flex-nowrap lg:flex-wrap gap-1.5 overflow-x-auto vera-no-scrollbar pb-0.5 lg:pb-0">{["Todas", "Vitais", "Medo", "Mentais", "Paralisia", "Fadiga & Físicas", "Sentidos", "Combate"].map((tab) => <button key={tab} type="button" aria-pressed={conditionCategory === tab} onClick={() => setConditionCategory(tab)} className={cn("shrink-0 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] lg:text-xs transition-colors touch-manipulation", conditionCategory === tab ? "border-indigo-400 bg-indigo-500/20 text-indigo-200" : "border-white/15 text-zinc-300 hover:border-indigo-400 hover:text-white")}>{tab}</button>)}</div>
                  </div>
                  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain vera-touch-scroll p-3 lg:p-4">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {conditionOptions.filter((c) => {
                    const full = CONDITIONS.find((item) => item.id === c.key);
                    return `${c.label} ${c.shortDesc} ${full?.descricaoCompleta ?? ""}`.toLowerCase().includes(conditionSearch.toLowerCase()) && (conditionCategory === "Todas" || full?.categoria === conditionCategory);
                  }).map((cond) => (
                    <label
                      key={cond.key}
                      className={cn(
                        "flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2.5 text-xs transition-colors select-none touch-manipulation vera-list-row",
                        cond.active
                          ? cond.cls
                          : "border-white/10 bg-zinc-950 text-zinc-300 hover:bg-zinc-900"
                      )}
                    >
                      <div className="min-w-0">
                        <div className="font-medium">{cond.label}</div>
                        <div className="text-[10px] opacity-75 truncate">
                          {cond.shortDesc}
                        </div>
                      </div>
                      <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded border", cond.active ? "border-indigo-400 bg-indigo-600 text-white" : "border-slate-500 bg-slate-900")}>
                      {cond.active && <Check className="h-3.5 w-3.5" />}
                      <input
                        type="checkbox"
                        checked={cond.active}
                        onChange={(e) =>
                          toggleCondition(cond.key, e.target.checked)
                        }
                        className="sr-only"
                      />
                      </span>
                    </label>
                  ))}
                  </div></div>
                  <div className="shrink-0 sticky bottom-0 flex items-center justify-between border-t border-white/10 bg-[#121218] px-3.5 pt-2.5 pb-[max(0.85rem,env(safe-area-inset-bottom))] lg:p-4">
                    <div className="flex items-center gap-3 text-xs text-zinc-400"><span>{activeConditions.length} ativas</span><button type="button" onClick={() => conditionOptions.filter(c=>c.active).forEach(c=>toggleCondition(c.key,false))} className="text-rose-300 hover:text-rose-200 touch-manipulation">Limpar</button></div>
                    <Button variant="primary" size="sm" onClick={() => setCondPopoverOpen(false)}>Concluir</Button>
                  </div>
                </div>
              </div>,
              document.body
            )}
        </div>

        {/* Section B: Resistências a Dano (RD) sob demanda */}
        <div
          ref={rdRef}
          className="relative border-t border-white/10 pt-3.5 space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-zinc-200">
              <Shield className="h-3.5 w-3.5 text-zinc-400" />
              <TermTooltip term="RD" label="Resistências (RD)" />
            </span>
            <button
              type="button"
              onClick={() => setRdPopoverOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-[#14141A] px-2 py-1 text-xs font-medium text-zinc-300 hover:border-white/25 hover:text-white transition-colors"
            >
              <Plus className="h-3 w-3" />
              <span>RD</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {originBloodRd > 0 && (
              <Badge
                variant="danger"
                className="font-mono text-[11px]"
                title={`RD a Sangue automática da origem ${originDef?.name ?? ""}`}
              >
                Sangue {originBloodRd} (Origem)
              </Badge>
            )}
            {resistanceEntries.length === 0 && originBloodRd === 0 ? (
              <span className="text-xs text-zinc-500">
                Nenhuma RD ativa
              </span>
            ) : (
              resistanceEntries.map(([type, val]) => (
                <Badge
                  key={type}
                  variant="default"
                  className="font-mono text-[11px] gap-1.5 pr-1.5 py-0.5"
                >
                  <span>
                    {type} {val}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeResistance(type)}
                    className="text-zinc-500 hover:text-rose-400"
                    aria-label={`Remover RD ${type}`}
                  >
                    <Trash2 className="h-2.5 w-2.5" />
                  </button>
                </Badge>
              ))
            )}
          </div>

          {/* Popover via Portal: Adicionar / Gerenciar RD */}
          {rdPopoverOpen &&
            rdCoords &&
            typeof document !== "undefined" &&
            createPortal(
              <div
                ref={rdPortalRef}
                style={{
                  top: rdCoords.top,
                  left: rdCoords.left,
                  width: rdCoords.width,
                }}
                className="fixed z-50 rounded-lg border border-white/20 bg-[#121218] p-3 shadow-2xl space-y-2.5 text-[#F4F4F5]"
              >
                <div className="flex items-center justify-between pb-1 border-b border-white/10">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    Adicionar Resistência a Dano
                  </span>
                  <button
                    type="button"
                    onClick={() => setRdPopoverOpen(false)}
                    className="text-zinc-400 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex gap-1.5">
                  <Select
                    value={newResType}
                    onChange={(e) => setNewResType(e.target.value)}
                    className="h-8 text-xs flex-1"
                  >
                    {COMMON_DAMAGE_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </Select>
                  <Input
                    type="number"
                    min={1}
                    value={newResVal}
                    onChange={(e) => setNewResVal(Number(e.target.value) || 0)}
                    className="h-8 w-14 font-mono text-xs text-center px-1"
                  />
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      addResistance();
                      setRdPopoverOpen(false);
                    }}
                    className="h-8 px-2.5"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>,
              document.body
            )}
        </div>

        {/* Section C: Ajustes Manuais & Atalho Discreto para o Rolador */}
        <div className="border-t border-white/10 pt-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1 text-[11px]",
                combat.canCounterAttack ? "text-emerald-400" : "text-zinc-500"
              )}
              title={
                combat.canCounterAttack
                  ? "Reação disponível: faça um ataque corpo a corpo se o inimigo errar você"
                  : "Requer ser treinado na perícia Luta"
              }
            >
              <Swords className="h-3 w-3" />
              <span>
                Contra-ataque:{" "}
                {combat.canCounterAttack ? "Disponível" : "Req. Luta"}
              </span>
            </span>

            <button
              type="button"
              onClick={() => setDefAdjustOpen((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] transition-colors",
                defAdjustOpen || hasManualDefAdjustments
                  ? "text-zinc-200 bg-white/10"
                  : "text-zinc-500 hover:text-zinc-300"
              )}
              title="Ajustes manuais de Proteção, Defesa e Deslocamento"
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span>Ajustes</span>
              {defAdjustOpen ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>
          </div>

          {defAdjustOpen && (
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div>
                <label className="font-mono text-[9px] uppercase text-zinc-400 block mb-1">
                  Prot+
                </label>
                <Input
                  type="number"
                  value={agent.defense.protectionBonus}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      defense: {
                        ...prev.defense,
                        protectionBonus: Number(e.target.value) || 0,
                      },
                    }))
                  }
                  className="h-7 font-mono text-xs px-2"
                />
              </div>
              <div>
                <label className="font-mono text-[9px] uppercase text-zinc-400 block mb-1">
                  Def+
                </label>
                <Input
                  type="number"
                  value={
                    (agent.defense.abilityBonus ?? 0) + agent.defense.otherBonus
                  }
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      defense: {
                        ...prev.defense,
                        abilityBonus: 0,
                        otherBonus: Number(e.target.value) || 0,
                      },
                    }))
                  }
                  className="h-7 font-mono text-xs px-2"
                />
              </div>
              <div>
                <label className="font-mono text-[9px] uppercase text-zinc-400 flex items-center gap-0.5 mb-1">
                  <Footprints className="h-2.5 w-2.5" /> Desl (m)
                </label>
                <Input
                  type="number"
                  value={agent.defense.displacement}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      defense: {
                        ...prev.defense,
                        displacement: Math.max(0, Number(e.target.value) || 0),
                      },
                    }))
                  }
                  className="h-7 font-mono text-xs px-2"
                />
              </div>
            </div>
          )}

          {/* Discreet shortcut to open main Roller */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setQuickRollerOpen(true)}
              className="flex w-full items-center justify-center gap-1.5 rounded-md border border-white/10 bg-[#121218] py-1.5 text-xs text-zinc-400 hover:border-white/20 hover:text-zinc-100 transition-colors"
            >
              <Dices className="h-3.5 w-3.5" />
              <span>Abrir Rolador de Dados</span>
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
