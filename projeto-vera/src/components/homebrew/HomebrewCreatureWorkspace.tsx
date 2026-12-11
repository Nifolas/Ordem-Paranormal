"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  Copy,
  Dices,
  ExternalLink,
  Heart,
  Pencil,
  Plus,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Trash2,
  X,
} from "lucide-react";
import type {
  AttributeKey,
  ParanormalElement,
  Threat,
  ThreatAbility,
  ThreatAttack,
} from "@/types/ordem";
import { useAppStore } from "@/store/useAppStore";
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import { ElementSymbol } from "@/components/ui/ElementSymbol";
import { cn, ELEMENT_STYLES, formatSigned, generateId } from "@/lib/utils";
import { pushAppToast } from "@/lib/toast";
import {
  clampThreatPv,
  formatCritSpec,
  isThreatBloodied,
  normalizeHomebrewThreat,
  parseCritSpec,
  rollThreatD20Test,
  rollThreatDamageFormula,
} from "@/lib/homebrew-helpers";

type CreatureTab = "atributos" | "combate" | "poderes" | "lore";

const CREATURE_ELEMENTS: ParanormalElement[] = [
  "Sangue",
  "Morte",
  "Conhecimento",
  "Energia",
  "Medo",
  "Realidade",
];

const CREATURE_SIZES = [
  "Minúsculo",
  "Pequeno",
  "Médio",
  "Grande",
  "Enorme",
  "Colossal",
];

const ACTION_TYPES = [
  "Padrão",
  "Movimento",
  "Completa",
  "Livre",
  "Reação",
];

const POWER_ACTION_TYPES = [
  "Passiva",
  "Livre",
  "Movimento",
  "Padrão",
  "Completa",
  "Reação",
];

const DAMAGE_TYPES = [
  "Corte",
  "Impacto",
  "Perfuração",
  "Balístico",
  "Sangue",
  "Morte",
  "Conhecimento",
  "Energia",
  "Mental",
  "Fogo",
  "Frio",
  "Químico",
];

const ATTR_KEYS: AttributeKey[] = ["AGI", "FOR", "INT", "PRE", "VIG"];

const CREATURE_TABS: { id: CreatureTab; label: string; icon: React.ElementType }[] = [
  { id: "atributos", label: "Atributos", icon: Shield },
  { id: "combate", label: "Combate", icon: Swords },
  { id: "poderes", label: "Poderes", icon: Sparkles },
  { id: "lore", label: "Lore", icon: BookOpen },
];

const LABEL_CLS =
  "text-[11px] font-mono uppercase tracking-wider text-[var(--text-body)] mb-1 block";

function createDefaultThreatDraft(): Threat {
  return normalizeHomebrewThreat({
    id: "",
    name: "",
    vd: 40,
    element: "Sangue",
    secondaryTags: "",
    size: "Médio",
    type: "Criatura",
    pv: 80,
    pvAtual: 80,
    defense: 19,
    displacement: "9m / 6q",
    disturbingPresence: { dt: 16, damage: "2d6", nexImmunity: 25 },
    resistances: "Sangue 10",
    immunities: "",
    vulnerabilities: "Morte",
    enigmaOfFear: "",
    attributes: { AGI: 2, FOR: 3, INT: 1, PRE: 2, VIG: 3 },
    saves: { fortitude: 10, reflexos: 5, vontade: 5 },
    skills: [
      { name: "Fortitude", dice: 3, bonus: 10 },
      { name: "Reflexos", dice: 2, bonus: 5 },
      { name: "Vontade", dice: 2, bonus: 5 },
      { name: "Iniciativa", dice: 2, bonus: 5 },
      { name: "Percepção", dice: 2, bonus: 5 },
    ],
    attacks: [
      {
        id: generateId("tatk"),
        name: "Garras Paranormais",
        actionType: "Padrão",
        range: "Corpo a Corpo",
        diceCount: 3,
        testBonus: 10,
        damageFormula: "2d8+6",
        damageType: "Corte",
        threatRange: 20,
        critMultiplier: 2,
        notes: "",
      },
    ],
    abilities: [],
    description: "",
    gmNotes: "",
    imageUrl: "",
    source: "homebrew",
    isHomebrew: true,
  });
}

function createEmptyAttack(defaultDamageType: string): ThreatAttack {
  return {
    id: generateId("tatk"),
    name: "Novo Ataque",
    actionType: "Padrão",
    range: "Corpo a Corpo",
    diceCount: 2,
    testBonus: 10,
    damageFormula: "2d8+5",
    damageType: defaultDamageType || "Corte",
    threatRange: 20,
    critMultiplier: 2,
    notes: "",
  };
}

function createEmptyAbility(): ThreatAbility {
  return {
    id: generateId("tab"),
    name: "",
    actionType: "Passiva",
    dtOrCost: "",
    description: "",
  };
}

export function HomebrewCreatureWorkspace() {
  const { threats, addThreat, updateThreat, deleteThreat, pushRoll } =
    useAppStore();

  const homebrewThreats = useMemo(
    () =>
      threats
        .filter((t) => t.isHomebrew || t.source === "homebrew")
        .map((t) => normalizeHomebrewThreat(t)),
    [threats]
  );

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editorTab, setEditorTab] = useState<CreatureTab>("atributos");
  const [draft, setDraft] = useState<Threat>(createDefaultThreatDraft);
  const [pvDeltaInput, setPvDeltaInput] = useState("");

  // Interactive Session Sheet modal state
  const [openSheetId, setOpenSheetId] = useState<string | null>(null);
  const [sheetTab, setSheetTab] = useState<CreatureTab>("atributos");
  const [sheetPvDelta, setSheetPvDelta] = useState("");

  const activeSheetThreat = useMemo(() => {
    if (!openSheetId) return null;
    return homebrewThreats.find((t) => t.id === openSheetId) ?? null;
  }, [homebrewThreats, openSheetId]);

  const resetEditor = () => {
    setEditingId(null);
    setEditorTab("atributos");
    setDraft(createDefaultThreatDraft());
    setPvDeltaInput("");
  };

  const startEdit = (threat: Threat) => {
    const normalized = normalizeHomebrewThreat(threat);
    setEditingId(normalized.id);
    setDraft(normalized);
    setEditorTab("atributos");
    setOpenSheetId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const patchDraft = (updater: (prev: Threat) => Threat) => {
    setDraft((prev) => updater(prev));
  };

  // ==================== ROLL HELPERS (RollOverlay) ====================

  const handleRollAttribute = (
    creatureName: string,
    attr: AttributeKey,
    val: number,
    element?: ParanormalElement
  ) => {
    const res = rollThreatD20Test(val, 0, 20);
    pushRoll({
      actorName: creatureName || "Criatura",
      label: `Teste de ${attr}`,
      kind: "attribute",
      element,
      formula: val <= 0 ? "2d20 (menor)" : `${val}d20 (maior)`,
      diceRolled: res.diceRolled,
      chosenDie: res.chosen,
      mode: res.mode,
      bonus: 0,
      total: res.total,
      isNat20: res.isNat20,
      isNat1: res.isNat1,
      details: `Atributo ${attr} (${val})`,
    });
  };

  const handleRollSkill = (
    creatureName: string,
    skill: { name: string; dice: number; bonus: number },
    element?: ParanormalElement
  ) => {
    const res = rollThreatD20Test(skill.dice, skill.bonus, 20);
    pushRoll({
      actorName: creatureName || "Criatura",
      label: skill.name,
      kind: "skill",
      element,
      formula: `${skill.dice <= 0 ? "2d20 (menor)" : `${skill.dice}d20`}${
        skill.bonus !== 0 ? formatSigned(skill.bonus) : ""
      }`,
      diceRolled: res.diceRolled,
      chosenDie: res.chosen,
      mode: res.mode,
      bonus: skill.bonus,
      total: res.total,
      isNat20: res.isNat20,
      isNat1: res.isNat1,
      details: `Perícia / Resistência (${skill.name})`,
    });
  };

  const handleRollAttackTest = (
    creatureName: string,
    atk: ThreatAttack,
    element?: ParanormalElement
  ) => {
    const res = rollThreatD20Test(atk.diceCount, atk.testBonus, atk.threatRange);
    pushRoll({
      actorName: creatureName || "Criatura",
      label: `${atk.name} (Ataque)`,
      kind: "attack",
      element,
      formula: `${atk.diceCount <= 0 ? "2d20 (menor)" : `${atk.diceCount}d20`}${
        atk.testBonus !== 0 ? formatSigned(atk.testBonus) : ""
      }`,
      diceRolled: res.diceRolled,
      chosenDie: res.chosen,
      mode: res.mode,
      bonus: atk.testBonus,
      total: res.total,
      isNat20: res.isNat20,
      isNat1: res.isNat1,
      isCriticalThreat: res.isCrit,
      details: `${atk.actionType || "Padrão"} · ${atk.range || "Corpo a Corpo"} · Crítico ${formatCritSpec(
        atk.threatRange,
        atk.critMultiplier
      )}${res.isCrit ? " · AMEAÇA DE CRÍTICO!" : ""}`,
    });
  };

  const handleRollAttackDamage = (
    creatureName: string,
    atk: ThreatAttack,
    critical = false,
    element?: ParanormalElement
  ) => {
    const mult = critical ? Math.max(2, atk.critMultiplier || 2) : 1;
    const res = rollThreatDamageFormula(atk.damageFormula, mult);
    pushRoll({
      actorName: creatureName || "Criatura",
      label: `${atk.name} (${critical ? `Dano Crítico x${mult}` : "Dano"})`,
      kind: "damage",
      element,
      damageType: atk.damageType,
      formula: critical
        ? `${atk.damageFormula} (Crítico x${mult})`
        : atk.damageFormula,
      diceRolled: res.diceRolled,
      mode: "sum",
      bonus: res.bonus,
      total: res.total,
      isCriticalDamage: critical,
      details: `${res.partsSummary} · Tipo: ${atk.damageType}${
        atk.notes ? ` · ${atk.notes}` : ""
      }`,
    });
  };

  // ==================== SAVE CREATURE ====================

  const handleSaveCreature = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      pushAppToast({
        variant: "warning",
        title: "Informe o nome da criatura",
      });
      setEditorTab("atributos");
      return;
    }

    const cleanedAbilities = draft.abilities.filter(
      (ab) => ab.name.trim() || ab.description.trim()
    );
    const cleanedSkills = draft.skills.filter((sk) => sk.name.trim());

    const payload: Threat = normalizeHomebrewThreat({
      ...draft,
      id: editingId ?? generateId("hb-threat"),
      name: draft.name.trim(),
      abilities: cleanedAbilities,
      skills: cleanedSkills,
      source: "homebrew",
      isHomebrew: true,
    });

    if (editingId) {
      updateThreat(editingId, () => payload);
      pushAppToast({ variant: "success", title: "Alterações salvas" });
      resetEditor();
    } else {
      addThreat(payload);
      pushAppToast({
        variant: "success",
        title: `Criatura "${payload.name}" salva no Bestiário!`,
      });
      resetEditor();
    }
  };

  // ==================== LIVE HP ADJUSTMENT ====================

  const adjustDraftPv = (delta: number) => {
    patchDraft((prev) => {
      const nextPv = clampThreatPv((prev.pvAtual ?? prev.pv) + delta, prev.pv);
      if (editingId) {
        updateThreat(editingId, (stored) => ({
          ...stored,
          pvAtual: clampThreatPv(nextPv, stored.pv),
        }));
      }
      return { ...prev, pvAtual: nextPv };
    });
  };

  const adjustSavedThreatPv = (threat: Threat, delta: number) => {
    const current = threat.pvAtual ?? threat.pv;
    const nextPv = clampThreatPv(current + delta, threat.pv);
    updateThreat(threat.id, (prev) => ({
      ...prev,
      pvAtual: clampThreatPv(nextPv, prev.pv),
    }));
  };

  const draftPvAtual = draft.pvAtual ?? draft.pv;
  const draftBloodied = isThreatBloodied(draftPvAtual, draft.pv);
  const draftPvPct = Math.max(
    0,
    Math.min(100, Math.round((draftPvAtual / Math.max(1, draft.pv)) * 100))
  );

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      {/* ==================== BUILDER / EDITOR (7 cols desktop) ==================== */}
      <Card className="p-4 sm:p-5 lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <ElementSymbol
              element={draft.element}
              colored
              className="h-5 w-5 shrink-0"
            />
            <h2 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)] truncate">
              {editingId
                ? `Editar Criatura: ${draft.name || "Sem nome"}`
                : "Construtor Completo de Criatura / Ameaça"}
            </h2>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={resetEditor}
              className="inline-flex items-center gap-1 rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] text-[var(--text-body)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3 w-3" /> Cancelar edição
            </button>
          )}
        </div>

        {/* 4 Tabs Navigation */}
        <div
          className="flex flex-nowrap overflow-x-auto no-scrollbar gap-1 border-b border-[var(--border-subtle)] pb-2"
          role="tablist"
          aria-label="Abas do criador de criatura"
        >
          {CREATURE_TABS.map((t) => {
            const Icon = t.icon;
            const active = editorTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setEditorTab(t.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-[3px] border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap",
                  active
                    ? "border-[var(--border-hover)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-semibold"
                    : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/50"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
                {t.id === "combate" && (
                  <span className="ml-0.5 text-[10px] opacity-75">
                    ({draft.attacks.length})
                  </span>
                )}
                {t.id === "poderes" && (
                  <span className="ml-0.5 text-[10px] opacity-75">
                    ({draft.abilities.length})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSaveCreature} className="space-y-4">
          {/* -------------------- TAB 1: ATRIBUTOS -------------------- */}
          {editorTab === "atributos" && (
            <div className="space-y-4">
              {/* Identidade e estatísticas base */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={LABEL_CLS}>Nome da Criatura *</label>
                  <Input
                    required
                    placeholder="Ex.: Aniquilação, Zumbi de Sangue Bestial..."
                    value={draft.name}
                    onChange={(e) =>
                      patchDraft((p) => ({ ...p, name: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <label className={LABEL_CLS}>Elemento Principal</label>
                  <Select
                    value={draft.element}
                    onChange={(e) =>
                      patchDraft((p) => ({
                        ...p,
                        element: e.target.value as ParanormalElement,
                      }))
                    }
                  >
                    {CREATURE_ELEMENTS.map((el) => (
                      <option key={el} value={el}>
                        {el}
                      </option>
                    ))}
                  </Select>
                </div>

                <div>
                  <label className={LABEL_CLS}>
                    Elementos Secundários / Tags
                  </label>
                  <Input
                    placeholder="Ex.: Morte, Medo · Criatura"
                    value={draft.secondaryTags ?? ""}
                    onChange={(e) =>
                      patchDraft((p) => ({
                        ...p,
                        secondaryTags: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className={LABEL_CLS}>VD</label>
                  <Input
                    type="number"
                    min={0}
                    value={draft.vd}
                    onChange={(e) =>
                      patchDraft((p) => ({
                        ...p,
                        vd: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="font-mono"
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Tamanho</label>
                  <Select
                    value={draft.size}
                    onChange={(e) =>
                      patchDraft((p) => ({ ...p, size: e.target.value }))
                    }
                  >
                    {CREATURE_SIZES.map((sz) => (
                      <option key={sz} value={sz}>
                        {sz}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className={LABEL_CLS}>Defesa</label>
                  <Input
                    type="number"
                    min={0}
                    value={draft.defense}
                    onChange={(e) =>
                      patchDraft((p) => ({
                        ...p,
                        defense: Math.max(0, Number(e.target.value) || 0),
                      }))
                    }
                    className="font-mono"
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Deslocamento</label>
                  <Input
                    placeholder="9m / 6q"
                    value={draft.displacement}
                    onChange={(e) =>
                      patchDraft((p) => ({
                        ...p,
                        displacement: e.target.value,
                      }))
                    }
                    className="font-mono"
                  />
                </div>
              </div>

              {/* Controle de Vida Dinâmico */}
              <div
                className={cn(
                  "rounded-[3px] border p-3.5 space-y-3 bg-[var(--bg-base)]",
                  draftPvAtual <= 0
                    ? "border-red-500/70"
                    : draftBloodied
                    ? "border-red-500/50"
                    : "border-[var(--border-subtle)]"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Heart className="h-4 w-4 text-red-400" />
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                      Pontos de Vida (PV)
                    </span>
                    {draftPvAtual <= 0 ? (
                      <span className="rounded-[2px] border border-red-500/60 bg-red-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-red-300">
                        DERROTADA
                      </span>
                    ) : (
                      draftBloodied && (
                        <span className="rounded-[2px] border border-red-500/50 bg-red-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-red-300">
                          MACHUCADO
                        </span>
                      )
                    )}
                  </div>
                  <span className="font-mono text-sm font-bold text-[var(--text-primary)] tabular-nums">
                    {draftPvAtual} / {draft.pv}
                  </span>
                </div>

                {/* Barra de PV */}
                <div className="h-2.5 w-full overflow-hidden rounded-[2px] bg-[var(--bg-elevated)]">
                  <div
                    className={cn(
                      "h-full transition-all duration-200",
                      draftPvAtual <= 0
                        ? "bg-red-700"
                        : draftBloodied
                        ? "bg-red-500"
                        : "bg-emerald-500"
                    )}
                    style={{ width: `${draftPvPct}%` }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={LABEL_CLS}>PV Atual</label>
                    <Input
                      type="number"
                      min={0}
                      max={draft.pv}
                      value={draftPvAtual}
                      onChange={(e) =>
                        patchDraft((p) => ({
                          ...p,
                          pvAtual: clampThreatPv(Number(e.target.value), p.pv),
                        }))
                      }
                      className="font-mono h-8"
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>PV Máximo</label>
                    <Input
                      type="number"
                      min={1}
                      value={draft.pv}
                      onChange={(e) => {
                        const nextMax = Math.max(1, Number(e.target.value) || 1);
                        patchDraft((p) => ({
                          ...p,
                          pv: nextMax,
                          pvAtual: editingId
                            ? clampThreatPv(p.pvAtual ?? nextMax, nextMax)
                            : nextMax,
                        }));
                      }}
                      className="font-mono h-8"
                    />
                  </div>
                </div>

                {/* Botões rápidos de dano/cura */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {[-10, -5, -1, 1, 5, 10].map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      onClick={() => adjustDraftPv(delta)}
                      className={cn(
                        "rounded-[3px] border px-2 py-1 font-mono text-[11px] font-semibold transition-colors",
                        delta < 0
                          ? "border-red-500/35 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                          : "border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                      )}
                    >
                      {delta > 0 ? `+${delta}` : delta}
                    </button>
                  ))}
                  <div className="flex items-center gap-1 ml-auto">
                    <Input
                      type="number"
                      placeholder="± valor"
                      value={pvDeltaInput}
                      onChange={(e) => setPvDeltaInput(e.target.value)}
                      className="h-7 w-20 font-mono text-xs"
                    />
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={() => {
                        const val = Number(pvDeltaInput);
                        if (!Number.isFinite(val) || val === 0) return;
                        adjustDraftPv(val);
                        setPvDeltaInput("");
                      }}
                    >
                      Aplicar
                    </Button>
                  </div>
                </div>
              </div>

              {/* Presença Perturbadora */}
              <div className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 space-y-2.5">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                  Presença Perturbadora
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className={LABEL_CLS}>DT (Vontade)</label>
                    <Input
                      type="number"
                      min={0}
                      value={draft.disturbingPresence.dt}
                      onChange={(e) =>
                        patchDraft((p) => ({
                          ...p,
                          disturbingPresence: {
                            ...p.disturbingPresence,
                            dt: Math.max(0, Number(e.target.value) || 0),
                          },
                        }))
                      }
                      className="font-mono h-8"
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Dano Mental</label>
                    <Input
                      placeholder="Ex.: 4d6"
                      value={draft.disturbingPresence.damage}
                      onChange={(e) =>
                        patchDraft((p) => ({
                          ...p,
                          disturbingPresence: {
                            ...p.disturbingPresence,
                            damage: e.target.value,
                          },
                        }))
                      }
                      className="font-mono h-8"
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>NEX Imune (%)</label>
                    <Input
                      type="number"
                      min={0}
                      max={99}
                      placeholder="Ex.: 50"
                      value={draft.disturbingPresence.nexImmunity ?? ""}
                      onChange={(e) =>
                        patchDraft((p) => ({
                          ...p,
                          disturbingPresence: {
                            ...p.disturbingPresence,
                            nexImmunity:
                              e.target.value === ""
                                ? undefined
                                : Math.max(0, Number(e.target.value) || 0),
                          },
                        }))
                      }
                      className="font-mono h-8"
                    />
                  </div>
                </div>
              </div>

              {/* Resistências, Imunidades e Vulnerabilidades */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className={LABEL_CLS}>Resistências a Dano</label>
                  <Input
                    placeholder="Ex.: Corte 10, Sangue 20"
                    value={draft.resistances}
                    onChange={(e) =>
                      patchDraft((p) => ({ ...p, resistances: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Imunidades</label>
                  <Input
                    placeholder="Ex.: Dano mental, sangramento"
                    value={draft.immunities ?? ""}
                    onChange={(e) =>
                      patchDraft((p) => ({ ...p, immunities: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLS}>Vulnerabilidades</label>
                  <Input
                    placeholder="Ex.: Morte, Fogo"
                    value={draft.vulnerabilities ?? ""}
                    onChange={(e) =>
                      patchDraft((p) => ({
                        ...p,
                        vulnerabilities: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              {/* 5 Atributos Editáveis e Clicáveis para Rolar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                    Atributos (edite ou clique no dado para rolar)
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {ATTR_KEYS.map((attr) => {
                    const val = draft.attributes[attr];
                    return (
                      <div
                        key={attr}
                        className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-2 text-center space-y-1.5"
                      >
                        <label className="block font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          {attr}
                        </label>
                        <Input
                          type="number"
                          min={0}
                          max={10}
                          value={val}
                          onChange={(e) =>
                            patchDraft((p) => ({
                              ...p,
                              attributes: {
                                ...p.attributes,
                                [attr]: Math.max(0, Number(e.target.value) || 0),
                              },
                            }))
                          }
                          className="h-8 text-center font-mono text-sm font-bold px-1"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleRollAttribute(draft.name, attr, val)
                          }
                          title={`Rolar ${attr} (${val <= 0 ? "2d20 menor" : `${val}d20`})`}
                          className="inline-flex w-full items-center justify-center gap-1 rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-1 font-mono text-[10px] text-[var(--text-body)] hover:text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors"
                        >
                          <Dices className="h-3 w-3" />
                          <span className="hidden sm:inline">Rolar</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Perícias e Resistências Roláveis */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                    Perícias &amp; Resistências
                  </span>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() =>
                      patchDraft((p) => ({
                        ...p,
                        skills: [
                          ...p.skills,
                          { name: "Nova Perícia", dice: 2, bonus: 5 },
                        ],
                      }))
                    }
                  >
                    <Plus className="h-3 w-3" /> Adicionar Perícia
                  </Button>
                </div>

                <div className="space-y-2">
                  {draft.skills.map((sk, idx) => (
                    <div
                      key={`${sk.name}-${idx}`}
                      className="grid grid-cols-12 gap-2 items-end rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-2.5"
                    >
                      <div className="col-span-12 sm:col-span-5">
                        <label className={LABEL_CLS}>Perícia</label>
                        <Input
                          value={sk.name}
                          onChange={(e) =>
                            patchDraft((p) => ({
                              ...p,
                              skills: p.skills.map((item, i) =>
                                i === idx ? { ...item, name: e.target.value } : item
                              ),
                            }))
                          }
                          className="h-8 text-xs"
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-2">
                        <label className={LABEL_CLS}>d20</label>
                        <Input
                          type="number"
                          min={0}
                          max={10}
                          value={sk.dice}
                          onChange={(e) =>
                            patchDraft((p) => ({
                              ...p,
                              skills: p.skills.map((item, i) =>
                                i === idx
                                  ? { ...item, dice: Math.max(0, Number(e.target.value) || 0) }
                                  : item
                              ),
                            }))
                          }
                          className="h-8 font-mono text-xs"
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-2">
                        <label className={LABEL_CLS}>Bônus</label>
                        <Input
                          type="number"
                          value={sk.bonus}
                          onChange={(e) =>
                            patchDraft((p) => ({
                              ...p,
                              skills: p.skills.map((item, i) =>
                                i === idx
                                  ? { ...item, bonus: Number(e.target.value) || 0 }
                                  : item
                              ),
                            }))
                          }
                          className="h-8 font-mono text-xs"
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-3 flex items-center justify-end gap-1">
                        <Button
                          type="button"
                          size="xs"
                          variant="outline"
                          onClick={() => handleRollSkill(draft.name, sk)}
                          title={`Rolar ${sk.name}`}
                          className="h-8 flex-1"
                        >
                          <Dices className="h-3 w-3" /> Rolar
                        </Button>
                        <button
                          type="button"
                          onClick={() =>
                            patchDraft((p) => ({
                              ...p,
                              skills: p.skills.filter((_, i) => i !== idx),
                            }))
                          }
                          title="Remover perícia"
                          aria-label={`Remover perícia ${sk.name}`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* -------------------- TAB 2: COMBATE -------------------- */}
          {editorTab === "combate" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[var(--text-body)]">
                  Configure os ataques da criatura e teste as rolagens de acerto e dano diretamente no RollOverlay.
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    patchDraft((p) => ({
                      ...p,
                      attacks: [...p.attacks, createEmptyAttack(p.element)],
                    }))
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Adicionar Ataque
                </Button>
              </div>

              {draft.attacks.length === 0 ? (
                <div className="rounded-[3px] border border-dashed border-[var(--border-subtle)] p-6 text-center text-xs text-[var(--text-muted)]">
                  Nenhum ataque configurado. Clique em &ldquo;+ Adicionar Ataque&rdquo;.
                </div>
              ) : (
                <div className="space-y-3">
                  {draft.attacks.map((atk, idx) => (
                    <div
                      key={atk.id}
                      className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
                        <span className="font-display text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                          Ataque #{idx + 1} · {atk.name || "Sem nome"}
                        </span>
                        <div className="flex flex-wrap items-center gap-1">
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => handleRollAttackTest(draft.name, atk)}
                          >
                            <Dices className="h-3 w-3" /> Rolar Ataque
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() =>
                              handleRollAttackDamage(draft.name, atk, false)
                            }
                          >
                            Rolar Dano
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() =>
                              handleRollAttackDamage(draft.name, atk, true)
                            }
                            title={`Rolar dano crítico (x${atk.critMultiplier})`}
                          >
                            Crítico x{atk.critMultiplier}
                          </Button>
                          <button
                            type="button"
                            onClick={() =>
                              patchDraft((p) => ({
                                ...p,
                                attacks: [
                                  ...p.attacks,
                                  {
                                    ...atk,
                                    id: generateId("tatk"),
                                    name: `${atk.name} (Cópia)`,
                                  },
                                ],
                              }))
                            }
                            title="Duplicar ataque"
                            aria-label="Duplicar ataque"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-[3px] text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              patchDraft((p) => ({
                                ...p,
                                attacks: p.attacks.filter((a) => a.id !== atk.id),
                              }))
                            }
                            title="Excluir ataque"
                            aria-label="Excluir ataque"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-[3px] text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid gap-2.5 sm:grid-cols-3">
                        <div>
                          <label className={LABEL_CLS}>Nome do Ataque</label>
                          <Input
                            placeholder="Ex.: Garras Sangrentas"
                            value={atk.name}
                            onChange={(e) =>
                              patchDraft((p) => ({
                                ...p,
                                attacks: p.attacks.map((a) =>
                                  a.id === atk.id
                                    ? { ...a, name: e.target.value }
                                    : a
                                ),
                              }))
                            }
                            className="h-8 text-xs"
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLS}>Ação</label>
                          <Select
                            value={atk.actionType ?? "Padrão"}
                            onChange={(e) =>
                              patchDraft((p) => ({
                                ...p,
                                attacks: p.attacks.map((a) =>
                                  a.id === atk.id
                                    ? { ...a, actionType: e.target.value }
                                    : a
                                ),
                              }))
                            }
                            className="h-8 text-xs"
                          >
                            {ACTION_TYPES.map((act) => (
                              <option key={act} value={act}>
                                {act}
                              </option>
                            ))}
                          </Select>
                        </div>
                        <div>
                          <label className={LABEL_CLS}>Alcance / Tipo</label>
                          <Input
                            placeholder="Corpo a Corpo, Curto, Médio..."
                            value={atk.range ?? ""}
                            onChange={(e) =>
                              patchDraft((p) => ({
                                ...p,
                                attacks: p.attacks.map((a) =>
                                  a.id === atk.id
                                    ? { ...a, range: e.target.value }
                                    : a
                                ),
                              }))
                            }
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                        <div>
                          <label className={LABEL_CLS}>Dados (d20)</label>
                          <Input
                            type="number"
                            min={0}
                            max={10}
                            value={atk.diceCount}
                            onChange={(e) =>
                              patchDraft((p) => ({
                                ...p,
                                attacks: p.attacks.map((a) =>
                                  a.id === atk.id
                                    ? {
                                        ...a,
                                        diceCount: Math.max(
                                          0,
                                          Number(e.target.value) || 0
                                        ),
                                      }
                                    : a
                                ),
                              }))
                            }
                            className="h-8 font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLS}>Bônus Teste</label>
                          <Input
                            type="number"
                            value={atk.testBonus}
                            onChange={(e) =>
                              patchDraft((p) => ({
                                ...p,
                                attacks: p.attacks.map((a) =>
                                  a.id === atk.id
                                    ? {
                                        ...a,
                                        testBonus: Number(e.target.value) || 0,
                                      }
                                    : a
                                ),
                              }))
                            }
                            className="h-8 font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLS}>Dano</label>
                          <Input
                            placeholder="2d10+10"
                            value={atk.damageFormula}
                            onChange={(e) =>
                              patchDraft((p) => ({
                                ...p,
                                attacks: p.attacks.map((a) =>
                                  a.id === atk.id
                                    ? { ...a, damageFormula: e.target.value }
                                    : a
                                ),
                              }))
                            }
                            className="h-8 font-mono text-xs"
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLS}>Tipo de Dano</label>
                          <Select
                            value={
                              DAMAGE_TYPES.includes(atk.damageType)
                                ? atk.damageType
                                : "Corte"
                            }
                            onChange={(e) =>
                              patchDraft((p) => ({
                                ...p,
                                attacks: p.attacks.map((a) =>
                                  a.id === atk.id
                                    ? { ...a, damageType: e.target.value }
                                    : a
                                ),
                              }))
                            }
                            className="h-8 text-xs"
                          >
                            {DAMAGE_TYPES.map((dt) => (
                              <option key={dt} value={dt}>
                                {dt}
                              </option>
                            ))}
                          </Select>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                          <label className={LABEL_CLS}>Crítico</label>
                          <Input
                            placeholder="20/x2"
                            defaultValue={formatCritSpec(
                              atk.threatRange,
                              atk.critMultiplier
                            )}
                            onBlur={(e) => {
                              const parsed = parseCritSpec(e.target.value);
                              patchDraft((p) => ({
                                ...p,
                                attacks: p.attacks.map((a) =>
                                  a.id === atk.id
                                    ? {
                                        ...a,
                                        threatRange: parsed.threatRange,
                                        critMultiplier: parsed.critMultiplier,
                                      }
                                    : a
                                ),
                              }));
                            }}
                            className="h-8 font-mono text-xs"
                          />
                        </div>
                      </div>

                      <div>
                        <label className={LABEL_CLS}>
                          Efeito Adicional (opcional)
                        </label>
                        <Input
                          placeholder="Ex.: Alvo fica Sangrando (Fortitude DT 25 evita)"
                          value={atk.notes ?? ""}
                          onChange={(e) =>
                            patchDraft((p) => ({
                              ...p,
                              attacks: p.attacks.map((a) =>
                                a.id === atk.id
                                  ? { ...a, notes: e.target.value }
                                  : a
                              ),
                            }))
                          }
                          className="h-8 text-xs"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* -------------------- TAB 3: PODERES -------------------- */}
          {editorTab === "poderes" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[var(--text-body)]">
                  Adicione habilidades especiais, ações paranormais e o Enigma de Medo da criatura.
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    patchDraft((p) => ({
                      ...p,
                      abilities: [...p.abilities, createEmptyAbility()],
                    }))
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Adicionar Poder / Habilidade
                </Button>
              </div>

              {draft.abilities.length === 0 ? (
                <div className="rounded-[3px] border border-dashed border-[var(--border-subtle)] p-5 text-center text-xs text-[var(--text-muted)]">
                  Nenhum poder cadastrado ainda.
                </div>
              ) : (
                <div className="space-y-3">
                  {draft.abilities.map((ab, idx) => (
                    <div
                      key={ab.id}
                      className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                          Poder #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            patchDraft((p) => ({
                              ...p,
                              abilities: p.abilities.filter(
                                (item) => item.id !== ab.id
                              ),
                            }))
                          }
                          title="Remover poder"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-[3px] text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-3">
                        <div>
                          <label className={LABEL_CLS}>Nome do Poder</label>
                          <Input
                            placeholder="Ex.: Grito Paralisante"
                            value={ab.name}
                            onChange={(e) =>
                              patchDraft((p) => ({
                                ...p,
                                abilities: p.abilities.map((item) =>
                                  item.id === ab.id
                                    ? { ...item, name: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className="h-8 text-xs"
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLS}>Tipo de Ação</label>
                          <Select
                            value={ab.actionType ?? "Passiva"}
                            onChange={(e) =>
                              patchDraft((p) => ({
                                ...p,
                                abilities: p.abilities.map((item) =>
                                  item.id === ab.id
                                    ? { ...item, actionType: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className="h-8 text-xs"
                          >
                            {POWER_ACTION_TYPES.map((act) => (
                              <option key={act} value={act}>
                                {act}
                              </option>
                            ))}
                          </Select>
                        </div>
                        <div>
                          <label className={LABEL_CLS}>
                            DT / Custo (opcional)
                          </label>
                          <Input
                            placeholder="Ex.: Vontade DT 25"
                            value={ab.dtOrCost ?? ""}
                            onChange={(e) =>
                              patchDraft((p) => ({
                                ...p,
                                abilities: p.abilities.map((item) =>
                                  item.id === ab.id
                                    ? { ...item, dtOrCost: e.target.value }
                                    : item
                                ),
                              }))
                            }
                            className="h-8 text-xs"
                          />
                        </div>
                      </div>
                      <div>
                        <label className={LABEL_CLS}>Descrição</label>
                        <Textarea
                          rows={2}
                          placeholder="Descreva o efeito mecânico do poder..."
                          value={ab.description}
                          onChange={(e) =>
                            patchDraft((p) => ({
                              ...p,
                              abilities: p.abilities.map((item) =>
                                item.id === ab.id
                                  ? { ...item, description: e.target.value }
                                  : item
                              ),
                            }))
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Enigma de Medo */}
              <div className="rounded-[3px] border border-cyan-500/30 bg-[var(--bg-base)] p-3.5 space-y-1.5">
                <label className={LABEL_CLS}>
                  Enigma de Medo (opcional)
                </label>
                <Textarea
                  rows={3}
                  placeholder="Explique como os agentes podem descobrir/resolver o Enigma de Medo e quais imunidades ou resistências a criatura perde ao ser resolvido..."
                  value={draft.enigmaOfFear ?? ""}
                  onChange={(e) =>
                    patchDraft((p) => ({ ...p, enigmaOfFear: e.target.value }))
                  }
                />
              </div>
            </div>
          )}

          {/* -------------------- TAB 4: LORE -------------------- */}
          {editorTab === "lore" && (
            <div className="space-y-3">
              <div>
                <label className={LABEL_CLS}>Descrição &amp; Comportamento</label>
                <Textarea
                  rows={4}
                  placeholder="Aparência, comportamento em combate, rastros deixados na membrana..."
                  value={draft.description}
                  onChange={(e) =>
                    patchDraft((p) => ({ ...p, description: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className={LABEL_CLS}>
                  Origem / Notas do Mestre (opcional)
                </label>
                <Textarea
                  rows={3}
                  placeholder="Ganchos de investigação, pistas, segredos da mesa..."
                  value={draft.gmNotes ?? ""}
                  onChange={(e) =>
                    patchDraft((p) => ({ ...p, gmNotes: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className={LABEL_CLS}>Imagem / URL (opcional)</label>
                <Input
                  type="url"
                  placeholder="https://... (URL de arte da criatura)"
                  value={draft.imageUrl ?? ""}
                  onChange={(e) =>
                    patchDraft((p) => ({ ...p, imageUrl: e.target.value }))
                  }
                />
                {draft.imageUrl?.trim() && (
                  <div className="mt-2 overflow-hidden rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] max-h-48 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={draft.imageUrl}
                      alt={draft.name || "Prévia da criatura"}
                      className="max-h-48 w-auto object-contain"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap gap-2">
            <Button type="submit" variant="primary" className="flex-1">
              {editingId ? (
                <>
                  <Check className="h-4 w-4" /> Salvar Alterações na Criatura
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> Salvar Criatura no Bestiário
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>

      {/* ==================== SAVED CREATURES LIST (5 cols desktop) ==================== */}
      <div className="lg:col-span-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--text-body)]">
            Ameaças Homebrew ({homebrewThreats.length})
          </h2>
        </div>

        {homebrewThreats.length === 0 ? (
          <Card className="p-8 text-center border-dashed space-y-2">
            <Skull className="mx-auto h-7 w-7 text-[var(--text-muted)]" />
            <p className="text-xs text-[var(--text-muted)]">
              Nenhuma criatura homebrew criada ainda. Monte uma ao lado e ela
              aparecerá aqui, no Bestiário e no Escudo do Mestre.
            </p>
          </Card>
        ) : (
          homebrewThreats.map((t) => {
            const st = ELEMENT_STYLES[t.element] ?? ELEMENT_STYLES.Sangue;
            const pvAtual = t.pvAtual ?? t.pv;
            const bloodied = isThreatBloodied(pvAtual, t.pv);
            const pvPct = Math.max(
              0,
              Math.min(100, Math.round((pvAtual / Math.max(1, t.pv)) * 100))
            );
            return (
              <Card
                key={t.id}
                className={cn(
                  "p-4 space-y-2.5 border-l-[3px]",
                  st.borderLeft,
                  editingId === t.id && "ring-1 ring-[#ECECEF]"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <ElementSymbol
                        element={t.element}
                        colored
                        className="h-4 w-4 shrink-0"
                      />
                      <p className="font-display text-sm font-bold text-[var(--text-primary)] truncate">
                        {t.name}
                      </p>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        VD {t.vd}
                      </Badge>
                      {bloodied && (
                        <span className="rounded-[2px] border border-red-500/50 bg-red-500/15 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase text-red-300">
                          MACHUCADO
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-[11px] text-[var(--text-body)]">
                      PV {pvAtual}/{t.pv} · Def {t.defense} · {t.attacks.length}{" "}
                      ataque(s) · {t.abilities.length} poder(es)
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        const clone = normalizeHomebrewThreat({
                          ...t,
                          id: generateId("hb-threat"),
                          name: `${t.name} (Cópia)`,
                        });
                        addThreat(clone);
                        pushAppToast({
                          variant: "success",
                          title: `Criatura "${t.name}" duplicada`,
                        });
                      }}
                      title="Duplicar criatura"
                      aria-label={`Duplicar criatura ${t.name}`}
                      className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-[3px] text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(t)}
                      title="Editar criatura"
                      aria-label={`Editar criatura ${t.name}`}
                      className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-[3px] text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingId === t.id) resetEditor();
                        if (openSheetId === t.id) setOpenSheetId(null);
                        deleteThreat(t.id);
                      }}
                      title="Excluir criatura"
                      aria-label={`Excluir criatura ${t.name}`}
                      className="inline-flex min-h-[34px] min-w-[34px] items-center justify-center rounded-[3px] text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                {/* Mini barra de PV */}
                <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-[var(--bg-elevated)]">
                  <div
                    className={cn(
                      "h-full transition-all",
                      pvAtual <= 0
                        ? "bg-red-700"
                        : bloodied
                        ? "bg-red-500"
                        : "bg-emerald-500"
                    )}
                    style={{ width: `${pvPct}%` }}
                  />
                </div>

                {t.description && (
                  <p className="text-xs text-[var(--text-muted)] line-clamp-2">
                    {t.description}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Button
                    type="button"
                    size="xs"
                    variant="primary"
                    onClick={() => {
                      setOpenSheetId(t.id);
                      setSheetTab("atributos");
                      setSheetPvDelta("");
                    }}
                    className="flex-1"
                  >
                    <ExternalLink className="h-3 w-3" /> Abrir Ficha Interativa
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    onClick={() => startEdit(t)}
                  >
                    <Pencil className="h-3 w-3" /> Editar
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* ==================== INTERACTIVE SESSION SHEET MODAL ==================== */}
      <Modal
        open={Boolean(activeSheetThreat)}
        onClose={() => setOpenSheetId(null)}
        title={
          activeSheetThreat
            ? `${activeSheetThreat.name} · VD ${activeSheetThreat.vd}`
            : "Ficha de Criatura"
        }
        maxWidth="max-w-3xl"
      >
        {activeSheetThreat && (
          <div className="space-y-4">
            {/* Top Meta + Edit shortcut */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-[3px] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase",
                    (ELEMENT_STYLES[activeSheetThreat.element] ?? ELEMENT_STYLES.Sangue).badge
                  )}
                >
                  <ElementSymbol
                    element={activeSheetThreat.element}
                    colored
                    className="h-3 w-3"
                  />
                  {activeSheetThreat.element}
                </span>
                <Badge variant="outline" className="font-mono text-[10px]">
                  {activeSheetThreat.size}
                </Badge>
                <Badge variant="outline" className="font-mono text-[10px]">
                  Defesa {activeSheetThreat.defense}
                </Badge>
                <Badge variant="outline" className="font-mono text-[10px]">
                  Desl. {activeSheetThreat.displacement}
                </Badge>
              </div>
              <Button
                type="button"
                size="xs"
                variant="outline"
                onClick={() => startEdit(activeSheetThreat)}
              >
                <Pencil className="h-3 w-3" /> Editar Criatura
              </Button>
            </div>

            {/* 4 Tabs in Interactive Sheet */}
            <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-1 border-b border-[var(--border-subtle)] pb-2">
              {CREATURE_TABS.map((t) => {
                const Icon = t.icon;
                const active = sheetTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSheetTab(t.id)}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-1.5 rounded-[3px] border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap",
                      active
                        ? "border-[var(--border-hover)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-semibold"
                        : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Sheet Tab 1: Atributos & PV */}
            {sheetTab === "atributos" && (
              <div className="space-y-4">
                {(() => {
                  const pvAtual = activeSheetThreat.pvAtual ?? activeSheetThreat.pv;
                  const bloodied = isThreatBloodied(pvAtual, activeSheetThreat.pv);
                  const pvPct = Math.max(
                    0,
                    Math.min(
                      100,
                      Math.round((pvAtual / Math.max(1, activeSheetThreat.pv)) * 100)
                    )
                  );
                  return (
                    <div
                      className={cn(
                        "rounded-[3px] border p-3.5 space-y-2.5 bg-[var(--bg-base)]",
                        bloodied || pvAtual <= 0
                          ? "border-red-500/60"
                          : "border-[var(--border-subtle)]"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Heart className="h-4 w-4 text-red-400" />
                          <span className="font-mono text-xs font-semibold uppercase text-[var(--text-primary)]">
                            Vida em Combate
                          </span>
                          {pvAtual <= 0 ? (
                            <span className="rounded-[2px] border border-red-500/60 bg-red-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-red-300">
                              DERROTADA
                            </span>
                          ) : (
                            bloodied && (
                              <span className="rounded-[2px] border border-red-500/50 bg-red-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-red-300">
                                MACHUCADO
                              </span>
                            )
                          )}
                        </div>
                        <span className="font-display text-lg font-bold tabular-nums text-[var(--text-primary)]">
                          {pvAtual} / {activeSheetThreat.pv}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-[2px] bg-[var(--bg-elevated)]">
                        <div
                          className={cn(
                            "h-full transition-all duration-200",
                            pvAtual <= 0
                              ? "bg-red-700"
                              : bloodied
                              ? "bg-red-500"
                              : "bg-emerald-500"
                          )}
                          style={{ width: `${pvPct}%` }}
                        />
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {[-10, -5, -1, 1, 5, 10].map((delta) => (
                          <button
                            key={delta}
                            type="button"
                            onClick={() =>
                              adjustSavedThreatPv(activeSheetThreat, delta)
                            }
                            className={cn(
                              "rounded-[3px] border px-2.5 py-1 font-mono text-xs font-semibold transition-colors",
                              delta < 0
                                ? "border-red-500/35 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                                : "border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                            )}
                          >
                            {delta > 0 ? `+${delta}` : delta}
                          </button>
                        ))}
                        <div className="flex items-center gap-1 ml-auto">
                          <Input
                            type="number"
                            placeholder="± dano/cura"
                            value={sheetPvDelta}
                            onChange={(e) => setSheetPvDelta(e.target.value)}
                            className="h-8 w-24 font-mono text-xs"
                          />
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() => {
                              const val = Number(sheetPvDelta);
                              if (!Number.isFinite(val) || val === 0) return;
                              adjustSavedThreatPv(activeSheetThreat, val);
                              setSheetPvDelta("");
                            }}
                          >
                            Aplicar
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 5 Atributos clicáveis */}
                <div className="grid grid-cols-5 gap-2">
                  {ATTR_KEYS.map((attr) => {
                    const val = activeSheetThreat.attributes[attr];
                    return (
                      <button
                        key={attr}
                        type="button"
                        onClick={() =>
                          handleRollAttribute(activeSheetThreat.name, attr, val)
                        }
                        className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-2.5 text-center transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--bg-elevated)]"
                      >
                        <span className="block font-mono text-[10px] font-bold uppercase text-[var(--text-muted)]">
                          {attr}
                        </span>
                        <span className="mt-1 block font-display text-xl font-bold tabular-nums text-[var(--text-primary)]">
                          {val}
                        </span>
                        <span className="mt-1 inline-flex items-center gap-1 font-mono text-[9px] uppercase text-[var(--text-muted)]">
                          <Dices className="h-2.5 w-2.5" /> Rolar
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Perícias clicáveis */}
                <div className="space-y-2">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                    Perícias &amp; Resistências (clique para rolar)
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeSheetThreat.skills.map((sk, idx) => (
                      <button
                        key={`${sk.name}-${idx}`}
                        type="button"
                        onClick={() =>
                          handleRollSkill(activeSheetThreat.name, sk)
                        }
                        className="flex items-center justify-between gap-2 rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-left transition-colors hover:border-[var(--border-hover)] hover:bg-[var(--bg-elevated)]"
                      >
                        <span className="text-xs font-medium text-[var(--text-primary)]">
                          {sk.name}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--text-body)] tabular-nums">
                          {sk.dice}d20{formatSigned(sk.bonus)}
                          <Dices className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Detalhes defensivos */}
                <div className="grid gap-2 sm:grid-cols-2 text-xs">
                  <div className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3">
                    <span className={LABEL_CLS}>Presença Perturbadora</span>
                    <p className="font-mono text-[var(--text-primary)]">
                      DT {activeSheetThreat.disturbingPresence.dt} ·{" "}
                      {activeSheetThreat.disturbingPresence.damage} mental
                      {activeSheetThreat.disturbingPresence.nexImmunity
                        ? ` · NEX ${activeSheetThreat.disturbingPresence.nexImmunity}%+ imune`
                        : ""}
                    </p>
                  </div>
                  <div className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 space-y-1">
                    {activeSheetThreat.resistances && (
                      <p>
                        <strong className="font-mono text-[10px] uppercase text-[var(--text-muted)]">
                          Resistências:{" "}
                        </strong>
                        <span className="text-[var(--text-primary)]">
                          {activeSheetThreat.resistances}
                        </span>
                      </p>
                    )}
                    {activeSheetThreat.immunities && (
                      <p>
                        <strong className="font-mono text-[10px] uppercase text-[var(--text-muted)]">
                          Imunidades:{" "}
                        </strong>
                        <span className="text-[var(--text-primary)]">
                          {activeSheetThreat.immunities}
                        </span>
                      </p>
                    )}
                    {activeSheetThreat.vulnerabilities && (
                      <p>
                        <strong className="font-mono text-[10px] uppercase text-red-400">
                          Vulnerabilidades:{" "}
                        </strong>
                        <span className="text-[var(--text-primary)]">
                          {activeSheetThreat.vulnerabilities}
                        </span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Sheet Tab 2: Combate */}
            {sheetTab === "combate" && (
              <div className="space-y-3">
                {activeSheetThreat.attacks.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] py-4 text-center">
                    Nenhum ataque cadastrado nesta criatura.
                  </p>
                ) : (
                  activeSheetThreat.attacks.map((atk) => (
                    <div
                      key={atk.id}
                      className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-sm font-bold text-[var(--text-primary)]">
                            {atk.name}
                          </p>
                          <p className="font-mono text-[11px] text-[var(--text-body)]">
                            {atk.actionType || "Padrão"} ·{" "}
                            {atk.range || "Corpo a Corpo"} · Teste{" "}
                            {atk.diceCount}d20{formatSigned(atk.testBonus)} ·{" "}
                            Dano {atk.damageFormula} ({atk.damageType}) · Crít{" "}
                            {formatCritSpec(atk.threatRange, atk.critMultiplier)}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Button
                            type="button"
                            size="xs"
                            variant="primary"
                            onClick={() =>
                              handleRollAttackTest(activeSheetThreat.name, atk)
                            }
                          >
                            <Dices className="h-3 w-3" /> Rolar Ataque
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() =>
                              handleRollAttackDamage(
                                activeSheetThreat.name,
                                atk,
                                false
                              )
                            }
                          >
                            Rolar Dano
                          </Button>
                          <Button
                            type="button"
                            size="xs"
                            variant="outline"
                            onClick={() =>
                              handleRollAttackDamage(
                                activeSheetThreat.name,
                                atk,
                                true
                              )
                            }
                          >
                            Crítico x{atk.critMultiplier}
                          </Button>
                        </div>
                      </div>
                      {atk.notes && (
                        <p className="text-xs text-[var(--text-body)] border-t border-[var(--border-subtle)] pt-2">
                          {atk.notes}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Sheet Tab 3: Poderes */}
            {sheetTab === "poderes" && (
              <div className="space-y-3">
                {activeSheetThreat.enigmaOfFear && (
                  <div className="rounded-[3px] border border-cyan-500/35 bg-cyan-500/5 p-3.5 space-y-1">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                      Enigma de Medo
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--text-primary)] whitespace-pre-line">
                      {activeSheetThreat.enigmaOfFear}
                    </p>
                  </div>
                )}

                {activeSheetThreat.abilities.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] py-4 text-center">
                    Nenhum poder especial registrado.
                  </p>
                ) : (
                  activeSheetThreat.abilities.map((ab) => (
                    <div
                      key={ab.id}
                      className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5 space-y-1"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                          {ab.name}
                        </span>
                        {ab.actionType && (
                          <Badge variant="outline" className="font-mono text-[10px]">
                            {ab.actionType}
                          </Badge>
                        )}
                        {ab.dtOrCost && (
                          <Badge variant="outline" className="font-mono text-[10px]">
                            {ab.dtOrCost}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--text-body)] whitespace-pre-line">
                        {ab.description}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Sheet Tab 4: Lore */}
            {sheetTab === "lore" && (
              <div className="space-y-3">
                {activeSheetThreat.imageUrl && (
                  <div className="overflow-hidden rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] max-h-60 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeSheetThreat.imageUrl}
                      alt={activeSheetThreat.name}
                      className="max-h-60 w-auto object-contain"
                    />
                  </div>
                )}
                <div className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5 space-y-1">
                  <span className={LABEL_CLS}>Descrição &amp; Comportamento</span>
                  <p className="text-xs leading-relaxed text-[var(--text-body)] whitespace-pre-line">
                    {activeSheetThreat.description || "Sem descrição registrada."}
                  </p>
                </div>
                {activeSheetThreat.gmNotes && (
                  <div className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3.5 space-y-1">
                    <span className={LABEL_CLS}>Origem / Notas do Mestre</span>
                    <p className="text-xs leading-relaxed text-[var(--text-body)] whitespace-pre-line">
                      {activeSheetThreat.gmNotes}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
