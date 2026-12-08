"use client";

import { EditAllyModal } from "@/components/sheet/edit/EditAllyModal";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Dices,
  Heart,
  PawPrint,
  Plus,
  Search,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  Pencil,
  Upload,
  Users,
  Zap,
} from "lucide-react";
import type {
  Agent,
  AgentAlly,
  AllyTemplateId,
  AllyType,
  SkillKey,
} from "@/types/ordem";
import {
  ALLY_TEMPLATES,
  buildAllyFromTemplate,
  type AllyTemplateDefinition,
} from "@/data/allies";
import { SKILLS_BY_KEY, SKILLS_LIST } from "@/data/skills";
import {
  getAgentEffectiveVitals,
  rollDiceFormula,
} from "@/lib/ordem-rules";
import { cn, generateId } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import {
  Badge,
  Button,
  Input,
  Modal,
  NumericInput,
  Select,
  Textarea,
} from "@/components/ui/primitives";

function formatShortBookLabel(label: string): string {
  const normalized = label.trim();
  if (/sobrevivendo ao horror/i.test(normalized)) return "SaH";
  if (/livro b[aá]sico/i.test(normalized)) return "Livro Básico";
  if (/arquivos secretos/i.test(normalized)) {
    return normalized.replace(/arquivos secretos/i, "Arq. Secretos");
  }
  if (/grim[oó]rio/i.test(normalized)) return "Grimório";
  return normalized;
}

function getAllyAccentBorder(tpl: AllyTemplateDefinition): string {
  const text = `${tpl.id} ${tpl.name} ${tpl.bonusSummary} ${tpl.abilityName}`.toLowerCase();
  if (tpl.kind === "pet") return "border-l-amber-500/80";
  if (/socorrista|m[eé]dic|cur|sa[uú]de|enferm/.test(text)) return "border-l-emerald-500/80";
  if (/ac[oó]lito|agatha|labirinto|ocult|ritual|esp[ií]rito|paranormal/.test(text)) return "border-l-purple-500/80";
  if (/guerrilheiro|jonas|tuco|atirador|ataque|dano|combate|luta|pontaria|aguiar|dalmo/.test(text)) return "border-l-red-600/80";
  if (/faz_tudo|faz-tudo|drone|tecnolog|utilit[aá]rio|espi[aã]o|inteligente|mec[aâ]nic/.test(text)) return "border-l-sky-500/80";
  return "border-l-[#9A9AA6]";
}

export function AlliesTab({
  agent,
  onUpdate,
  spendResource,
}: {
  agent: Agent;
  onUpdate: (updater: (prev: Agent) => Agent) => void;
  spendResource: (cost: number) => boolean;
}) {
  const { pushRoll } = useAppStore();
  const vitals = getAgentEffectiveVitals(agent);
  const resUnit = vitals.usingPd ? "PD" : "PE";

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editingAlly, setEditingAlly] = useState<AgentAlly | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<
    AllyTemplateId | "custom"
  >("acolito");
  const [allySearch, setAllySearch] = useState("");
  const [allyKindFilter, setAllyKindFilter] = useState<"todos" | "aliado" | "pet">("todos");
  const [allySourceFilter, setAllySourceFilter] = useState<string>("todos");
  const [customName, setCustomName] = useState("");
  const [chosenSkills, setChosenSkills] = useState<SkillKey[]>([]);
  const [customKind, setCustomKind] = useState<AllyType>("aliado");
  const [customBonusSummary, setCustomBonusSummary] = useState("");
  const [customFlatSkill, setCustomFlatSkill] = useState<SkillKey | "">("");
  const [customFlatValue, setCustomFlatValue] = useState(2);
  const [customAbilityName, setCustomAbilityName] = useState("");
  const [customAbilityCost, setCustomAbilityCost] = useState(1);
  const [customAbilityDesc, setCustomAbilityDesc] = useState("");
  const [customAbilityFormula, setCustomAbilityFormula] = useState("");
  const [expandedPetIds, setExpandedPetIds] = useState<Record<string, boolean>>(
    {}
  );

  const allies = agent.allies ?? [];
  const activeTemplate: AllyTemplateDefinition | undefined = ALLY_TEMPLATES.find(
    (t) => t.id === selectedTemplateId
  );

  const sourceOptions = useMemo(() => {
    const seen = new Set<string>();
    const list: { raw: string; short: string }[] = [];
    for (const tpl of ALLY_TEMPLATES) {
      if (!seen.has(tpl.sourceLabel)) {
        seen.add(tpl.sourceLabel);
        list.push({ raw: tpl.sourceLabel, short: formatShortBookLabel(tpl.sourceLabel) });
      }
    }
    return list;
  }, []);

  const filteredTemplates = useMemo(() => {
    const q = allySearch.trim().toLowerCase();
    return ALLY_TEMPLATES.filter((tpl) => {
      if (allyKindFilter !== "todos" && tpl.kind !== allyKindFilter) return false;
      if (allySourceFilter !== "todos" && tpl.sourceLabel !== allySourceFilter) return false;
      if (q) {
        const hay = `${tpl.name} ${tpl.bonusSummary} ${tpl.abilityName} ${tpl.abilityDescription} ${tpl.sourceLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allySearch, allyKindFilter, allySourceFilter]);

  const resetModal = () => {
    setSelectedTemplateId("acolito");
    setAllySearch("");
    setAllyKindFilter("todos");
    setAllySourceFilter("todos");
    setCustomName("");
    setChosenSkills([]);
    setCustomKind("aliado");
    setCustomBonusSummary("");
    setCustomFlatSkill("");
    setCustomFlatValue(2);
    setCustomAbilityName("");
    setCustomAbilityCost(1);
    setCustomAbilityDesc("");
    setCustomAbilityFormula("");
  };

  const toggleChosenSkill = (sk: SkillKey, maxCount: number) => {
    setChosenSkills((prev) => {
      if (prev.includes(sk)) return prev.filter((x) => x !== sk);
      if (prev.length >= maxCount) return [...prev.slice(1), sk];
      return [...prev, sk];
    });
  };

  const handleAddAlly = (e: React.FormEvent) => {
    e.preventDefault();
    let created: AgentAlly;

    if (selectedTemplateId === "custom") {
      if (!customName.trim()) return;
      const flatBonuses =
        customFlatSkill && customFlatValue !== 0
          ? { [customFlatSkill]: customFlatValue }
          : undefined;
      created = {
        id: generateId("ally"),
        templateId: "custom",
        name: customName.trim(),
        kind: customKind,
        helping: true,
        bonusSummary:
          customBonusSummary.trim() ||
          (customFlatSkill
            ? `+${customFlatValue} em ${SKILLS_BY_KEY[customFlatSkill]?.name}`
            : "Apoio tático customizado."),
        skillFlatBonuses: flatBonuses,
        abilityName: customAbilityName.trim() || "Apoio Especial",
        abilityPeCost: Math.max(0, customAbilityCost),
        abilityDescription:
          customAbilityDesc.trim() || "Habilidade ativa do aliado/pet.",
        abilityRollFormula: customAbilityFormula.trim() || undefined,
        dangerRuleEnabled: false,
        wounds: 0,
        combatStatsEnabled: customKind === "pet",
        petPv: 12,
        petMaxPv: 12,
        petDefense: 12,
        petAttack: "Ataque 1d6",
      };
    } else if (activeTemplate) {
      created = buildAllyFromTemplate({
        id: generateId("ally"),
        template: activeTemplate,
        customName,
        chosenSkills,
        customAbilityName:
          selectedTemplateId === "companheiro_animal"
            ? customAbilityName
            : undefined,
        customAbilityDescription:
          selectedTemplateId === "companheiro_animal"
            ? customAbilityDesc
            : undefined,
      });
    } else {
      return;
    }

    onUpdate((prev) => ({
      ...prev,
      allies: [created, ...(prev.allies ?? [])],
    }));
    resetModal();
    setAddModalOpen(false);
  };

  const updateAlly = (allyId: string, patch: Partial<AgentAlly>) => {
    onUpdate((prev) => ({
      ...prev,
      allies: (prev.allies ?? []).map((a) =>
        a.id === allyId ? { ...a, ...patch } : a
      ),
    }));
  };

  const handleAvatarUpload = (
    allyId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateAlly(allyId, { avatar: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUseAllyAbility = (ally: AgentAlly) => {
    if (ally.dangerRuleEnabled && (ally.wounds ?? 0) >= 2) return;
    if (ally.abilityPeCost > 0 && !spendResource(ally.abilityPeCost)) return;

    if (ally.abilityRollFormula?.trim()) {
      try {
        const res = rollDiceFormula({ formula: ally.abilityRollFormula.trim() });
        pushRoll({
          actorName: `${agent.name} (${ally.name})`,
          actorId: agent.id,
          label: `Aliado · ${ally.abilityName}`,
          kind: "ability",
          formula: `${res.effectiveFormula} (-${ally.abilityPeCost} ${resUnit})`,
          diceRolled: res.diceRolled,
          mode: "sum",
          bonus: res.bonus,
          total: res.total,
          details: `${ally.abilityDescription} • ${res.breakdown}`,
        });
        return;
      } catch {
        // fallback to non-dice log
      }
    }

    pushRoll({
      actorName: `${agent.name} (${ally.name})`,
      actorId: agent.id,
      label: `Aliado · ${ally.abilityName}`,
      kind: "ability",
      formula:
        ally.abilityPeCost > 0
          ? `-${ally.abilityPeCost} ${resUnit}`
          : "Sem custo",
      diceRolled: [],
      bonus: 0,
      total: ally.abilityPeCost,
      details: ally.abilityDescription,
    });
  };

  const handleRollDangerCheck = (ally: AgentAlly) => {
    const res = rollDiceFormula({ formula: "1d6" });
    const isOdd = res.total % 2 === 1;
    const curWounds = ally.wounds ?? 0;
    const nextWounds = isOdd
      ? (Math.min(2, curWounds + 1) as 0 | 1 | 2)
      : curWounds;

    if (isOdd) {
      updateAlly(ally.id, {
        wounds: nextWounds,
        helping: nextWounds >= 2 ? false : ally.helping,
      });
    }

    pushRoll({
      actorName: ally.name,
      actorId: agent.id,
      label: `Aliado em Perigo (1d6): ${ally.name}`,
      kind: "free",
      formula: "1d6 (Par=Intacto, Ímpar=Ferido)",
      diceRolled: res.diceRolled,
      mode: "sum",
      bonus: 0,
      total: res.total,
      isNat1: isOdd,
      details: isOdd
        ? nextWounds >= 2
          ? `ÍMPAR (${res.total}): ${ally.name} sofreu o 2º ferimento e MORREU (2/2)!`
          : `ÍMPAR (${res.total}): ${ally.name} ficou FERIDO (1/2)!`
        : `PAR (${res.total}): ${ally.name} saiu ileso!`,
    });
  };

  const activeHelpingCount = allies.filter(
    (a) => a.helping && (!a.dangerRuleEnabled || (a.wounds ?? 0) < 2)
  ).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="flex items-center gap-2">
          <h3 className="font-display text-sm font-bold tracking-tight text-zinc-100">
            Aliados & Pets
          </h3>
          <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300 tabular-nums">
            {allies.length} · {activeHelpingCount} ativo
            {activeHelpingCount === 1 ? "" : "s"}
          </span>
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            resetModal();
            setAddModalOpen(true);
          }}
        >
          <Plus className="h-3.5 w-3.5" /> Adicionar Aliado / Pet
        </Button>
      </div>

      <p className="font-mono text-[11px] text-[#8E8E9E] -mt-2">
        Aliados marcados como &ldquo;Ajudando Atualmente&rdquo; aplicam seus
        bônus passivos automaticamente nas Perícias e Ataques (bônus iguais de
        múltiplos aliados não se acumulam).
      </p>

      {allies.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#2A2A35] bg-[#0C0C10]/90 p-10 text-center flex flex-col items-center justify-center space-y-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-teal-500/30 bg-teal-500/10 text-teal-400">
            <PawPrint className="h-6 w-6" />
          </div>
          <div className="space-y-1 max-w-md">
            <p className="text-sm font-semibold text-[#F4F4F5]">
              Nenhum aliado ou companheiro animal vinculado ao dossiê
            </p>
            <p className="text-xs text-[#8E8E9E] leading-relaxed">
              Adicione aliados (Acólito, Faz-Tudo, Guerrilheiro, Socorrista) ou pets (Cão Adestrado, Companheiro Animal) que concedem bônus passivos automáticos e habilidades em campo.
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => {
              resetModal();
              setAddModalOpen(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" /> Adicionar Primeiro Aliado / Pet
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {allies.map((ally) => {
            const wounds = ally.wounds ?? 0;
            const isDead = Boolean(ally.dangerRuleEnabled && wounds >= 2);
            const isWounded = Boolean(ally.dangerRuleEnabled && wounds === 1);
            const petExpanded = Boolean(expandedPetIds[ally.id]);

            return (
              <div
                key={ally.id}
                className={cn(
                  "rounded-md border p-4 space-y-3 transition-colors",
                  isDead
                    ? "border-red-600/40 bg-red-950/10 opacity-75"
                    : ally.helping
                    ? "border-[#3A3A48] bg-[#0D0D11]"
                    : "border-[#22222A] bg-[#0A0A0E] opacity-85"
                )}
              >
                {/* Header Row */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    {/* Optional Avatar */}
                    <label className="group relative h-11 w-11 shrink-0 cursor-pointer overflow-hidden rounded-sm border border-[#2C2C38] bg-[#09090B]">
                      {ally.avatar ? (
                        <img
                          src={ally.avatar}
                          alt={ally.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#8E8E9E]">
                          {ally.kind === "pet" ? (
                            <PawPrint className="h-4 w-4" />
                          ) : (
                            <Users className="h-4 w-4" />
                          )}
                        </div>
                      )}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Upload className="h-3 w-3 text-[#F4F4F5]" />
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleAvatarUpload(ally.id, e)}
                        className="hidden"
                      />
                    </label>

                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-display text-[15px] font-bold text-[#F4F4F5]">
                          {ally.name}
                        </h4>
                        <Badge variant="outline" className="font-mono text-[10px] uppercase">
                          {ally.kind === "pet" ? "Pet" : "Aliado"}
                        </Badge>
                        {isDead && <Badge variant="danger">Morto (2/2)</Badge>}
                        {isWounded && (
                          <Badge variant="warning">Ferido (1/2)</Badge>
                        )}
                      </div>
                      <p className="text-xs text-[#D4D4D8]">
                        <span className="font-mono text-[10px] uppercase text-[#8E8E9E] mr-1.5">
                          BÔNUS PASSIVO:
                        </span>
                        {ally.bonusSummary}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={isDead}
                      onClick={() =>
                        updateAlly(ally.id, { helping: !ally.helping })
                      }
                      className={cn(
                        "rounded-sm border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors disabled:opacity-40",
                        ally.helping && !isDead
                          ? "border-emerald-500/45 bg-emerald-600/15 text-emerald-300"
                          : "border-[#22222A] bg-[#141419] text-[#8E8E9E] hover:text-[#D4D4D8]"
                      )}
                    >
                      {ally.helping && !isDead
                        ? "Ajudando"
                        : "Inativo"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingAlly(ally)}
                      className="rounded-sm p-1.5 text-[#6E6E7E] hover:bg-[#16161C] hover:text-[#ECECEF] transition-colors"
                      title="Editar aliado"
                      aria-label={`Editar aliado ${ally.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate((prev) => ({
                          ...prev,
                          allies: (prev.allies ?? []).filter(
                            (a) => a.id !== ally.id
                          ),
                        }))
                      }
                      className="rounded-sm p-1.5 text-[#6E6E7E] hover:bg-[#16161C] hover:text-red-400"
                      title="Remover aliado"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Active Ability Block */}
                <div className="rounded-sm border border-[#1E1E26] bg-[#121217] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-display text-xs font-bold text-[#F4F4F5]">
                        {ally.abilityName}
                      </span>
                      <span className="font-mono text-[10px] text-amber-300">
                        {ally.abilityPeCost} {resUnit}
                      </span>
                      {ally.abilityRollFormula && (
                        <span className="font-mono text-[10px] text-[#8E8E9E]">
                          · {ally.abilityRollFormula}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#A1A1AA] leading-relaxed">
                      {ally.abilityDescription}
                    </p>
                  </div>
                  <Button
                    size="xs"
                    variant="primary"
                    disabled={isDead}
                    onClick={() => handleUseAllyAbility(ally)}
                    className="shrink-0"
                  >
                    <Sparkles className="h-3 w-3" /> Usar Habilidade
                  </Button>
                </div>

                {/* Bottom Controls: Aliados em Perigo + Ficha de Pet */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#1A1A22]">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#8E8E9E] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(ally.dangerRuleEnabled)}
                        onChange={(e) =>
                          updateAlly(ally.id, {
                            dangerRuleEnabled: e.target.checked,
                          })
                        }
                      />
                      Aliados em Perigo
                    </label>

                    {ally.dangerRuleEnabled && (
                      <div className="inline-flex items-center gap-1.5 font-mono text-[10px]">
                        <span className="text-[#6E6E7E]">Ferimentos:</span>
                        {([1, 2] as const).map((pip) => {
                          const marked = wounds >= pip;
                          return (
                            <button
                              key={pip}
                              type="button"
                              onClick={() => {
                                const next = (wounds === pip ? pip - 1 : pip) as
                                  | 0
                                  | 1
                                  | 2;
                                updateAlly(ally.id, {
                                  wounds: next,
                                  helping: next >= 2 ? false : ally.helping,
                                });
                              }}
                              className={cn(
                                "h-5 w-5 rounded-sm border font-bold transition-colors",
                                marked
                                  ? pip === 2
                                    ? "border-red-500 bg-red-600 text-white"
                                    : "border-amber-500 bg-amber-500/30 text-amber-200"
                                  : "border-[#22222A] bg-[#09090B] text-[#6E6E7E]"
                              )}
                              title={
                                pip === 1 ? "Ferido (1/2)" : "Morto (2/2)"
                              }
                            >
                              {pip}
                            </button>
                          );
                        })}
                        <Button
                          size="xs"
                          variant="danger"
                          disabled={isDead}
                          onClick={() => handleRollDangerCheck(ally)}
                          className="h-6 px-2 text-[10px] font-mono"
                          title="Rolar 1d6 de risco: Par = Intacto, Ímpar = Ferido"
                        >
                          <Dices className="h-3 w-3" /> Risco 1d6
                        </Button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedPetIds((prev) => ({
                        ...prev,
                        [ally.id]: !prev[ally.id],
                      }))
                    }
                    className="inline-flex items-center gap-1 font-mono text-[10px] text-[#8E8E9E] hover:text-[#F4F4F5]"
                  >
                    Ficha Rápida (PV/Def/Atk)
                    {petExpanded ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )}
                  </button>
                </div>

                {/* Expandable Quick Pet Combat Sheet */}
                {petExpanded && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-sm border border-[#22222A] bg-[#09090B] p-3">
                    <div>
                      <label className="font-mono text-[9px] uppercase text-[#8E8E9E] flex items-center gap-1 mb-1">
                        <Heart className="h-2.5 w-2.5 text-red-400" /> PV (Atual / Máx)
                      </label>
                      <div className="flex items-center gap-1">
                        <NumericInput
                          min={0}
                          value={ally.petPv ?? 12}
                          onValueChange={(v) =>
                            updateAlly(ally.id, { petPv: Math.max(0, v) })
                          }
                          className="h-7 w-full rounded-sm border border-[#22222A] bg-[#101014] px-2 font-mono text-xs text-center text-[#F4F4F5] focus:outline-none"
                        />
                        <span className="font-mono text-xs text-[#6E6E7E]">/</span>
                        <NumericInput
                          min={1}
                          fallback={1}
                          value={ally.petMaxPv ?? 12}
                          onValueChange={(v) =>
                            updateAlly(ally.id, { petMaxPv: Math.max(1, v) })
                          }
                          className="h-7 w-full rounded-sm border border-[#22222A] bg-[#101014] px-2 font-mono text-xs text-center text-[#D4D4D8] focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="font-mono text-[9px] uppercase text-[#8E8E9E] flex items-center gap-1 mb-1">
                        <Shield className="h-2.5 w-2.5 text-sky-400" /> Defesa
                      </label>
                      <NumericInput
                        min={0}
                        value={ally.petDefense ?? 12}
                        onValueChange={(v) =>
                          updateAlly(ally.id, { petDefense: Math.max(0, v) })
                        }
                        className="h-7 w-full rounded-sm border border-[#22222A] bg-[#101014] px-2 font-mono text-xs text-center text-[#F4F4F5] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="font-mono text-[9px] uppercase text-[#8E8E9E] flex items-center gap-1 mb-1">
                        <Swords className="h-2.5 w-2.5 text-amber-400" /> Ataque
                      </label>
                      <Input
                        value={ally.petAttack ?? ""}
                        onChange={(e) =>
                          updateAlly(ally.id, { petAttack: e.target.value })
                        }
                        placeholder="Ex: Mordida 1d6+1"
                        className="h-7 text-xs font-mono"
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal: Adicionar Aliado ou Pet */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Adicionar Aliado ou Pet"
        description="Selecione um modelo oficial de aliado/companheiro ou configure um personagem customizado."
        maxWidth="lg:max-w-5xl lg:w-[95vw]"
        heightClass="lg:h-[88vh]"
        fullScreenMobile
        noPadding
      >
        <form
          onSubmit={handleAddAlly}
          className="flex flex-1 h-full min-h-0 flex-col bg-[#141824] overflow-hidden"
        >
          {/* Sticky Top Filter & Action Bar */}
          <div className="vera-modal-filters shrink-0 border-b border-slate-700/60 bg-[#141824]/95 px-3 py-2 lg:px-5 lg:py-3.5 space-y-2 lg:space-y-3">
            <div className="flex items-center justify-between gap-2">
              {/* Type Filter Pills */}
              <div className="flex flex-nowrap lg:flex-wrap items-center gap-1.5 overflow-x-auto vera-no-scrollbar min-w-0">
                {selectedTemplateId !== "custom" ? (
                  <>
                    {(
                      [
                        { id: "todos", label: "Todos", icon: Users },
                        { id: "aliado", label: "Aliados", icon: Shield },
                        { id: "pet", label: "Pets", icon: PawPrint },
                      ] as const
                    ).map((pill) => {
                      const PillIcon = pill.icon;
                      const active = allyKindFilter === pill.id;
                      const count =
                        pill.id === "todos"
                          ? ALLY_TEMPLATES.length
                          : ALLY_TEMPLATES.filter((t) => t.kind === pill.id).length;
                      return (
                        <button
                          key={pill.id}
                          type="button"
                          onClick={() => setAllyKindFilter(pill.id)}
                          className={cn(
                            "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 lg:px-3 lg:py-1.5 text-[11px] lg:text-xs font-semibold whitespace-nowrap transition-all touch-manipulation",
                            active
                              ? "border-indigo-400/70 bg-indigo-500/20 text-indigo-200 shadow-sm"
                              : "border-slate-700/70 bg-[#1B2030] text-slate-300 hover:border-slate-500 hover:text-white"
                          )}
                        >
                          <PillIcon className="h-3.5 w-3.5" />
                          <span>{pill.label}</span>
                          <span
                            className={cn(
                              "rounded-full px-1.5 py-0.5 font-mono text-[10px]",
                              active
                                ? "bg-indigo-400/25 text-indigo-100"
                                : "bg-slate-800 text-slate-400"
                            )}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedTemplateId("acolito")}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-700 bg-[#1B2030] px-3 py-1 text-xs font-semibold text-slate-200 hover:border-indigo-400/70 hover:text-white transition-colors touch-manipulation"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Voltar aos Modelos
                  </button>
                )}
              </div>

              {/* Create Custom Button */}
              {selectedTemplateId !== "custom" && (
                <button
                  type="button"
                  onClick={() => setSelectedTemplateId("custom")}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-dashed border-indigo-400/60 bg-indigo-500/10 px-2.5 py-1 lg:px-3.5 lg:py-1.5 text-[11px] lg:text-xs font-semibold text-indigo-200 hover:bg-indigo-500/20 hover:border-indigo-300 transition-colors touch-manipulation"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Criar Custom</span>
                  <span className="sm:hidden">Custom</span>
                </button>
              )}
            </div>

            {/* Search + Book Dropdown (hidden in custom mode) */}
            {selectedTemplateId !== "custom" && (
              <div className="flex items-center gap-2">
                <div className="relative flex-1 min-w-0">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={allySearch}
                    onChange={(e) => setAllySearch(e.target.value)}
                    placeholder="Buscar aliado, pet ou bônus..."
                    className="h-8 lg:h-10 rounded-xl border-slate-700/70 bg-[#1B2030] pl-9 text-xs lg:text-sm text-white placeholder:text-slate-400 focus:border-indigo-400"
                  />
                </div>
                <div className="w-36 sm:w-52 shrink-0">
                  <Select
                    value={allySourceFilter}
                    onChange={(e) => setAllySourceFilter(e.target.value)}
                    className="h-8 lg:h-10 rounded-xl border-slate-700/70 bg-[#1B2030] text-xs"
                  >
                    <option value="todos">Todos os Livros</option>
                    {sourceOptions.map((src) => (
                      <option key={src.raw} value={src.raw}>
                        {src.short}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            )}
          </div>

          {/* Scrollable Body */}
          {selectedTemplateId !== "custom" ? (
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain vera-touch-scroll p-3 lg:p-5">
              {filteredTemplates.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700/70 bg-[#1B2030]/60 py-14 px-6 text-center">
                  <Users className="h-8 w-8 text-slate-500 mb-2.5" />
                  <p className="text-sm font-semibold text-slate-200">
                    Nenhum aliado ou pet encontrado
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Tente ajustar a busca, o filtro de tipo ou o livro selecionado.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setAllySearch("");
                      setAllyKindFilter("todos");
                      setAllySourceFilter("todos");
                    }}
                    className="mt-4 rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-indigo-400 hover:text-white transition-colors"
                  >
                    Limpar filtros
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredTemplates.map((tpl) => {
                    const active = selectedTemplateId === tpl.id;
                    const accentBorder = getAllyAccentBorder(tpl);
                    const shortBook = formatShortBookLabel(tpl.sourceLabel);

                    return (
                      <div
                        key={tpl.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          setSelectedTemplateId(tpl.id);
                          setChosenSkills([]);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedTemplateId(tpl.id);
                            setChosenSkills([]);
                          }
                        }}
                        className={cn(
                          "group relative flex flex-col justify-between gap-3 rounded-[3px] border border-l-2 p-4 text-left transition-colors cursor-pointer",
                          accentBorder,
                          active
                            ? "border-[#ECECEF] bg-[#22222A]"
                            : "border-[#292932] bg-[#1B1B21] hover:border-[#3E3E4B] hover:bg-[#1F1F27]"
                        )}
                      >
                        {/* Top Row: Clean Typography + Book Stamp */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h4 className="font-display text-sm font-bold text-[#ECECEF] leading-snug truncate">
                              {tpl.name}
                            </h4>
                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#6E6E7A]">
                              {tpl.kind === "pet" ? "Pet / Companheiro" : "Aliado"}
                            </span>
                          </div>
                          <span className="shrink-0 whitespace-nowrap rounded-[2px] border border-[#292932] bg-[#141418] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                            {shortBook}
                          </span>
                        </div>

                        {/* Passive Bonus */}
                        <div className="space-y-1">
                          <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6E6E7A]">
                            Bônus Passivo
                          </span>
                          <p className="text-xs text-[#9A9AA6] leading-relaxed">
                            {tpl.bonusSummary}
                          </p>
                        </div>

                        {/* Active Ability Highlight Bar */}
                        <div className="rounded-[2px] border border-[#292932] bg-[#141418] px-3 py-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ECECEF] min-w-0">
                              <Zap className="h-3.5 w-3.5 shrink-0 text-[#9A9AA6]" strokeWidth={1.5} />
                              <span className="truncate">{tpl.abilityName}</span>
                            </span>
                            <span className="shrink-0 rounded-[2px] border border-[#292932] bg-[#1B1B21] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-amber-300">
                              {tpl.abilityPeCost > 0
                                ? `${tpl.abilityPeCost} ${resUnit}`
                                : "Livre"}
                            </span>
                          </div>
                          {tpl.abilityDescription && (
                            <p className="mt-1 text-[11px] text-[#9A9AA6] leading-snug line-clamp-2">
                              {tpl.abilityDescription}
                            </p>
                          )}
                        </div>

                        {/* Footer: Combat Stats (if any) + Select Stamp */}
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#292932]">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {tpl.defaultCombatStats ? (
                              <>
                                <span className="inline-flex items-center gap-1 rounded-[2px] border border-[#292932] bg-[#141418] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#ECECEF]">
                                  PV {tpl.defaultCombatStats.petPv}
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-[2px] border border-[#292932] bg-[#141418] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#ECECEF]">
                                  DEF {tpl.defaultCombatStats.petDefense}
                                </span>
                              </>
                            ) : (
                              <span className="font-mono text-[10px] uppercase tracking-wider text-[#6E6E7A]">
                                {tpl.requiresSkillChoice
                                  ? "Requer perícia"
                                  : "Pronto"}
                              </span>
                            )}
                          </div>

                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors",
                              active
                                ? "border-[#ECECEF] bg-[#ECECEF] text-[#0D0D10]"
                                : "border-[#292932] bg-[#141418] text-[#9A9AA6] group-hover:border-[#3E3E4B] group-hover:text-[#ECECEF]"
                            )}
                          >
                            {active ? (
                              <>
                                <Check className="h-3 w-3" strokeWidth={1.5} />
                                Selecionado
                              </>
                            ) : (
                              <>
                                <Plus className="h-3 w-3" strokeWidth={1.5} />
                                Selecionar
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            /* Custom Ally / Pet Form */
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-5">
              <div className="mx-auto max-w-3xl rounded-2xl border border-slate-700/60 bg-[#1B2030] p-5 space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-700/60">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-400/35 bg-indigo-500/15 text-indigo-300">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white">
                      Criar Aliado ou Pet Customizado
                    </h4>
                    <p className="text-xs text-slate-400">
                      Defina nome, bônus automático em perícia, habilidade ativa e custo de {resUnit}.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                      Nome do Aliado / Pet *
                    </label>
                    <Input
                      required
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="Ex: Rex, Dr. Helena, Informante..."
                      className="rounded-xl border-slate-700 bg-[#141824] text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                      Tipo
                    </label>
                    <Select
                      value={customKind}
                      onChange={(e) => setCustomKind(e.target.value as AllyType)}
                      className="rounded-xl border-slate-700 bg-[#141824]"
                    >
                      <option value="aliado">Aliado</option>
                      <option value="pet">Pet / Companheiro</option>
                    </Select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                      Bônus Automático em Perícia (opc.)
                    </label>
                    <div className="flex gap-2">
                      <Select
                        value={customFlatSkill}
                        onChange={(e) =>
                          setCustomFlatSkill(e.target.value as SkillKey | "")
                        }
                        className="flex-1 rounded-xl border-slate-700 bg-[#141824]"
                      >
                        <option value="">Nenhum</option>
                        {SKILLS_LIST.map((s) => (
                          <option key={s.key} value={s.key}>
                            {s.name}
                          </option>
                        ))}
                      </Select>
                      <Input
                        type="number"
                        value={customFlatValue}
                        onChange={(e) =>
                          setCustomFlatValue(Number(e.target.value) || 0)
                        }
                        className="w-20 rounded-xl border-slate-700 bg-[#141824] font-mono text-center text-white"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                      Resumo do Bônus Passivo
                    </label>
                    <Input
                      value={customBonusSummary}
                      onChange={(e) => setCustomBonusSummary(e.target.value)}
                      placeholder="Ex: +2 em Investigação e acesso a arquivos locais"
                      className="rounded-xl border-slate-700 bg-[#141824] text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                      Nome da Habilidade Ativa
                    </label>
                    <Input
                      value={customAbilityName}
                      onChange={(e) => setCustomAbilityName(e.target.value)}
                      placeholder="Ex: Cobertura Tática"
                      className="rounded-xl border-slate-700 bg-[#141824] text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                        Custo ({resUnit})
                      </label>
                      <Input
                        type="number"
                        min={0}
                        value={customAbilityCost}
                        onChange={(e) =>
                          setCustomAbilityCost(
                            Math.max(0, Number(e.target.value) || 0)
                          )
                        }
                        className="rounded-xl border-slate-700 bg-[#141824] font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                        Dado (opc.)
                      </label>
                      <Input
                        value={customAbilityFormula}
                        onChange={(e) => setCustomAbilityFormula(e.target.value)}
                        placeholder="1d6, 1d8+1"
                        className="rounded-xl border-slate-700 bg-[#141824] font-mono text-white"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                      Descrição da Habilidade
                    </label>
                    <Textarea
                      rows={3}
                      value={customAbilityDesc}
                      onChange={(e) => setCustomAbilityDesc(e.target.value)}
                      placeholder="Descreva o efeito da habilidade do aliado..."
                      className="rounded-xl border-slate-700 bg-[#141824] text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Sticky Bottom Configuration & Action Bar */}
          <div className="shrink-0 border-t border-slate-700/60 bg-[#141824] px-5 py-3.5 space-y-3">
            {/* Template-specific quick config (Skill Choice / Pet Ability) */}
            {selectedTemplateId !== "custom" && activeTemplate?.requiresSkillChoice && (
              <div className="rounded-xl border border-slate-700/70 bg-[#1B2030] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-200">
                    {activeTemplate.requiresSkillChoice.prompt}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold",
                      chosenSkills.length >= activeTemplate.requiresSkillChoice.count
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-amber-500/20 text-amber-300"
                    )}
                  >
                    {chosenSkills.length}/
                    {activeTemplate.requiresSkillChoice.maxCount ??
                      activeTemplate.requiresSkillChoice.count}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                  {SKILLS_LIST.filter(
                    (s) =>
                      !activeTemplate.requiresSkillChoice?.exclude?.includes(s.key)
                  ).map((sk) => {
                    const selected = chosenSkills.includes(sk.key);
                    return (
                      <button
                        key={sk.key}
                        type="button"
                        onClick={() =>
                          toggleChosenSkill(
                            sk.key,
                            activeTemplate.requiresSkillChoice?.maxCount ??
                              activeTemplate.requiresSkillChoice?.count ??
                              1
                          )
                        }
                        className={cn(
                          "rounded-lg border px-2.5 py-1 text-xs transition-colors",
                          selected
                            ? "border-indigo-400 bg-indigo-500/25 text-white font-semibold"
                            : "border-slate-700 bg-[#141824] text-slate-300 hover:border-slate-500 hover:text-white"
                        )}
                      >
                        {selected && <Check className="inline h-3 w-3 mr-1" />}
                        {sk.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {selectedTemplateId === "companheiro_animal" && (
              <div className="grid gap-2.5 sm:grid-cols-2 rounded-xl border border-slate-700/70 bg-[#1B2030] p-3">
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Nome da Habilidade do Pet (opc.)
                  </label>
                  <Input
                    value={customAbilityName}
                    onChange={(e) => setCustomAbilityName(e.target.value)}
                    placeholder="Ex: Faro Aguçado, Investida..."
                    className="h-9 rounded-lg border-slate-700 bg-[#141824] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-300 block mb-1">
                    Descrição da Habilidade (opc.)
                  </label>
                  <Input
                    value={customAbilityDesc}
                    onChange={(e) => setCustomAbilityDesc(e.target.value)}
                    placeholder="Efeito ao gastar 1 PE..."
                    className="h-9 rounded-lg border-slate-700 bg-[#141824] text-xs text-white"
                  />
                </div>
              </div>
            )}

            {/* Main Action Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {selectedTemplateId !== "custom" ? (
                <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <Input
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder={
                        activeTemplate
                          ? `Nome personalizado (opc.) — padrão: ${activeTemplate.name}`
                          : "Nome personalizado (opcional)"
                      }
                      className="h-10 rounded-xl border-slate-700/70 bg-[#1B2030] text-sm text-white placeholder:text-slate-400"
                    />
                  </div>
                  {activeTemplate?.requiresSkillChoice &&
                    chosenSkills.length < activeTemplate.requiresSkillChoice.count && (
                      <span className="inline-flex items-center gap-1.5 text-xs text-amber-300 shrink-0">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Escolha {activeTemplate.requiresSkillChoice.count} perícia(s)
                      </span>
                    )}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Preencha pelo menos o nome para adicionar o aliado/pet customizado.
                </p>
              )}

              <div className="flex items-center justify-end gap-2 shrink-0 pb-[env(safe-area-inset-bottom)]">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAddModalOpen(false)}
                  className="rounded-xl"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  disabled={
                    selectedTemplateId === "custom"
                      ? !customName.trim()
                      : Boolean(
                          activeTemplate?.requiresSkillChoice &&
                            chosenSkills.length <
                              activeTemplate.requiresSkillChoice.count
                        )
                  }
                  className="rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white border-0"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  {selectedTemplateId === "custom"
                    ? "Adicionar Customizado"
                    : `Adicionar ${activeTemplate ? activeTemplate.name : "à Ficha"}`}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </Modal>

      <EditAllyModal
        ally={editingAlly}
        onClose={() => setEditingAlly(null)}
        onSave={(updated) =>
          onUpdate((prev) => ({
            ...prev,
            allies: (prev.allies ?? []).map((a) =>
              a.id === updated.id ? updated : a
            ),
          }))
        }
      />
    </div>
  );
}
