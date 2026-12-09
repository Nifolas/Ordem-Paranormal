"use client";

import dynamic from "next/dynamic";
import {
  buildSyncedAttackFromWeapon,
  computeModifiedItemPreview,
} from "@/components/sheet/edit/item-editor-helpers";
import { pushAppToast } from "@/lib/toast";

const EditInventoryItemModal = dynamic(
  () =>
    import("@/components/sheet/edit/EditInventoryItemModal").then(
      (m) => m.EditInventoryItemModal
    ),
  { ssr: false }
);
const InventoryCatalogModal = dynamic(
  () => import("./InventoryCatalogModal").then((m) => m.InventoryCatalogModal),
  { ssr: false }
);

import React, { useDeferredValue, useMemo, useState } from "react";
import {
  AlertTriangle,
  Award,
  Backpack,
  Coins,
  Minus,
  Pill,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Swords,
  Trash2,
  Copy,
  Pencil,
  Weight,
  Wrench,
} from "lucide-react";
import type {
  Agent,
  AgentAttack,
  AppliedCurse,
  AppliedModification,
  CreditLimit,
  InventoryItem,
  ItemCategory,
  ItemCategoryType,
  Patente,
} from "@/types/ordem";
import {
  BASE_CURSES,
  BASE_MODIFICATIONS,
  ITEM_CATEGORY_BY_KEY,
  ITEM_CATEGORY_META,
} from "@/data/equipment";
import {
  COMMUNITY_CURSES,
  COMMUNITY_MODIFICATIONS,
} from "@/data/supplements";
import { filterByEnabledSources } from "@/lib/sources";
import { SourceBadge } from "@/components/SourceToggles";
import {
  calculateItemFinalCategory,
  calculateLoadAndCategories,
  canAddCurseToItem,
  CREDIT_LIMIT_DESCRIPTIONS,
  CREDIT_LIMITS_ORDER,
  getAmmoShotsPerPack,
  getDefaultMagazineCapacity,
  getPatenteFromPrestige,
  getPrestigeRangeForPatente,
  getProfessionTrainingDegree,
  getTrailCarryBonus,
  normalizeItemCategoryType,
  PATENTE_DETAILS,
  PATENTES_ORDER,
  resolveAgentPrestigeAndCredit,
} from "@/lib/ordem-rules";
import {
  buildAppliedModificationEntry,
  detectItemModContext,
  getCompatibleCurses,
  getCompatibleModifications,
  getLegacyIncompatibleCurses,
  getLegacyIncompatibleModifications,
  removeOneModificationInstance,
} from "@/lib/equipment-mods";
import { cn, ELEMENT_STYLES, generateId } from "@/lib/utils";
import { ITEM_CATEGORY_VISUALS, getItemVisualIcon } from "@/lib/ui-icons";
import { TermTooltip } from "@/components/ui/TermTooltip";
import { useAppStore } from "@/store/useAppStore";
import {
  Badge,
  Button,
  Input,
  Modal,
  NumericInput,
  Select,
} from "@/components/ui/primitives";

const ROMAN_CAT: Record<ItemCategory, string> = {
  0: "0",
  1: "I",
  2: "II",
  3: "III",
  4: "IV",
};

export function InventoryTab({
  agent,
  onUpdate,
}: {
  agent: Agent;
  onUpdate: (updater: (prev: Agent) => Agent) => void;
}) {
  const { homebrew } = useAppStore();

  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [typeFilter, setTypeFilter] = useState<"todos" | ItemCategoryType>(
    "todos"
  );
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [editingItemModal, setEditingItemModal] = useState<InventoryItem | null>(
    null
  );
  const [editingModsItemId, setEditingModsItemId] = useState<string | null>(
    null
  );
  const [curseError, setCurseError] = useState<string | null>(null);

  const prestigeMeta = resolveAgentPrestigeAndCredit(agent);
  const professionTraining = getProfessionTrainingDegree(agent);

  const loadStats = calculateLoadAndCategories({
    forAttr: agent.attributes.FOR,
    patente: prestigeMeta.patente,
    inventory: agent.inventory,
    extraCapacityBonus: getTrailCarryBonus(agent),
    organization: agent.organization,
    classId: agent.classId,
    professionTraining,
  });

  const handlePrestigeChange = (nextRaw: number) => {
    const nextPp = Math.max(0, Math.floor(Number.isFinite(nextRaw) ? nextRaw : 0));
    const nextPatente = getPatenteFromPrestige(nextPp);
    onUpdate((prev) => {
      const patenteChanged = prev.patente !== nextPatente;
      return {
        ...prev,
        prestigePoints: nextPp,
        patente: nextPatente,
        creditLimit: patenteChanged
          ? PATENTE_DETAILS[nextPatente].credit
          : prev.creditLimit ?? PATENTE_DETAILS[nextPatente].credit,
      };
    });
  };

  const handlePatenteChange = (nextPatente: Patente) => {
    const range = getPrestigeRangeForPatente(nextPatente);
    onUpdate((prev) => {
      const curPp = resolveAgentPrestigeAndCredit(prev).prestigePoints;
      const inRange = curPp >= range.min && curPp <= range.max;
      return {
        ...prev,
        patente: nextPatente,
        prestigePoints: inRange ? curPp : range.min,
        creditLimit: PATENTE_DETAILS[nextPatente].credit,
      };
    });
  };

  const handleCreditLimitChange = (nextCredit: CreditLimit) => {
    onUpdate((prev) => ({
      ...prev,
      creditLimit: nextCredit,
    }));
  };

  const allModifications = useMemo(
    () => [
      ...(homebrew.modifications ?? []),
      ...filterByEnabledSources(COMMUNITY_MODIFICATIONS, agent.enabledSources),
      ...BASE_MODIFICATIONS,
    ],
    [homebrew.modifications, agent.enabledSources]
  );

  const allCurses = useMemo(
    () => [
      ...(homebrew.curses ?? []),
      ...filterByEnabledSources(COMMUNITY_CURSES, agent.enabledSources),
      ...BASE_CURSES,
    ],
    [homebrew.curses, agent.enabledSources]
  );

  const editingItem = useMemo(
    () => agent.inventory.find((i) => i.id === editingModsItemId) ?? null,
    [agent.inventory, editingModsItemId]
  );

  const editingItemContext = useMemo(
    () => (editingItem ? detectItemModContext(editingItem) : null),
    [editingItem]
  );

  const editingCompatibleMods = useMemo(
    () =>
      editingItem
        ? getCompatibleModifications(editingItem, allModifications)
        : [],
    [editingItem, allModifications]
  );

  const editingLegacyMods = useMemo(
    () =>
      editingItem
        ? getLegacyIncompatibleModifications(editingItem, allModifications)
        : [],
    [editingItem, allModifications]
  );

  const editingCompatibleCurses = useMemo(
    () => (editingItem ? getCompatibleCurses(editingItem, allCurses) : []),
    [editingItem, allCurses]
  );

  const editingLegacyCurses = useMemo(
    () =>
      editingItem ? getLegacyIncompatibleCurses(editingItem, allCurses) : [],
    [editingItem, allCurses]
  );

  // Counts across all 9 standardized categories
  const countsByType = useMemo(() => {
    const counts: Record<ItemCategoryType, number> = {
      arma: 0,
      protecao: 0,
      municao: 0,
      acessorio: 0,
      explosivo: 0,
      operacional: 0,
      medicamento: 0,
      paranormal: 0,
      amaldicoado: 0,
    };
    for (const item of agent.inventory) {
      counts[normalizeItemCategoryType(item)]++;
    }
    return counts;
  }, [agent.inventory]);

  // Filtered & grouped into the 9 standardized categories
  const groupedInventory = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const matching = agent.inventory.filter((item) => {
      const catKey = normalizeItemCategoryType(item);
      if (typeFilter !== "todos" && catKey !== typeFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        ITEM_CATEGORY_BY_KEY[catKey].label.toLowerCase().includes(q) ||
        (item.element?.toLowerCase().includes(q) ?? false)
      );
    });

    return ITEM_CATEGORY_META.map((meta) => ({
      meta,
      items: matching.filter(
        (it) => normalizeItemCategoryType(it) === meta.key
      ),
    })).filter((g) => g.items.length > 0);
  }, [agent.inventory, deferredSearch, typeFilter]);

  const addModOnItem = (itemId: string, mod: AppliedModification) => {
    onUpdate((prev) => ({
      ...prev,
      inventory: prev.inventory.map((it) => {
        if (it.id !== itemId) return it;
        const current = it.modifications ?? [];
        return {
          ...it,
          modifications: [...current, mod],
        };
      }),
    }));
  };

  const removeModFromItem = (itemId: string, modId: string) => {
    onUpdate((prev) => ({
      ...prev,
      inventory: prev.inventory.map((it) => {
        if (it.id !== itemId) return it;
        return {
          ...it,
          modifications: removeOneModificationInstance(it.modifications, modId),
        };
      }),
    }));
  };

  const removeExactModFromItem = (itemId: string, exactModId: string) => {
    onUpdate((prev) => ({
      ...prev,
      inventory: prev.inventory.map((it) => {
        if (it.id !== itemId) return it;
        return {
          ...it,
          modifications: (it.modifications ?? []).filter((m) => m.id !== exactModId),
        };
      }),
    }));
  };

  const toggleCurseOnItem = (itemId: string, curse: AppliedCurse) => {
    const target = agent.inventory.find((i) => i.id === itemId);
    if (!target) return;
    const current = target.curses ?? [];
    const exists = current.some((c) => c.id === curse.id);
    if (!exists) {
      const check = canAddCurseToItem(current, curse.element);
      if (!check.allowed) {
        setCurseError(
          `Bloqueado: maldições de ${curse.element} são opressoras a ${check.conflictingElement} no mesmo item (Sangue ↔ Morte, Conhecimento ↔ Energia).`
        );
        return;
      }
    }
    setCurseError(null);
    onUpdate((prev) => ({
      ...prev,
      inventory: prev.inventory.map((it) => {
        if (it.id !== itemId) return it;
        const list = it.curses ?? [];
        return {
          ...it,
          curses: exists
            ? list.filter((c) => c.id !== curse.id)
            : [...list, curse],
        };
      }),
    }));
  };

  const adjustQuantity = (itemId: string, delta: number) => {
    onUpdate((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) =>
        i.id === itemId
          ? { ...i, quantity: Math.max(1, i.quantity + delta) }
          : i
      ),
    }));
  };

  const consumeMedicineDose = (item: InventoryItem) => {
    const maxUses = item.maxUses ?? 2;
    const currentUses = item.currentUses ?? maxUses;
    if (currentUses <= 0) return;
    const nextUses = currentUses - 1;
    const gr = item.riskGrade ?? 0;

    onUpdate((prev) => ({
      ...prev,
      dailyMedicineUses: (prev.dailyMedicineUses ?? 0) + 1,
      dailyRiskGradeSum: (prev.dailyRiskGradeSum ?? 0) + gr,
      inventory: prev.inventory.map((i) =>
        i.id === item.id ? { ...i, currentUses: nextUses, maxUses } : i
      ),
    }));
  };

  const restoreMedicineDoses = (item: InventoryItem) => {
    const maxUses = item.maxUses ?? 2;
    onUpdate((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) =>
        i.id === item.id ? { ...i, currentUses: maxUses, maxUses } : i
      ),
    }));
  };

  const hasRiskMedicinesInInventory = useMemo(
    () =>
      agent.inventory.some(
        (i) => i.riskGrade !== undefined || i.maxUses !== undefined
      ) ||
      (agent.dailyMedicineUses ?? 0) > 0 ||
      (agent.dailyRiskGradeSum ?? 0) > 0 ||
      (agent.enabledSources ?? []).includes("grimorio_do_cataclisma"),
    [
      agent.inventory,
      agent.dailyMedicineUses,
      agent.dailyRiskGradeSum,
      agent.enabledSources,
    ]
  );

  const dailyUses = agent.dailyMedicineUses ?? 0;
  const dailyGrSum = agent.dailyRiskGradeSum ?? 0;
  const isOverdoseAlert = dailyUses >= 3 && dailyGrSum >= 7;

  const sendWeaponToCombat = (item: InventoryItem) => {
    const ammoInfo = getDefaultMagazineCapacity(item.name);
    const isRanged =
      ammoInfo.isRanged ||
      item.weaponSubtype === "Fogo" ||
      item.weaponSubtype === "Disparo" ||
      item.skill === "pontaria";
    const cap = ammoInfo.capacity > 0 ? ammoInfo.capacity : isRanged ? 12 : 0;

    const atk: AgentAttack = {
      id: generateId("atk"),
      name: item.name,
      skill: item.skill ?? (isRanged ? "pontaria" : "luta"),
      attackBonus: 0,
      damageFormula: item.damageFormula ?? "1d6",
      extraDamageFormula: "",
      extraDamageMultipliesOnCrit: false,
      damageType: item.damageType ?? "Corte",
      threatRange: item.threatRange ?? 20,
      critMultiplier: item.critMultiplier ?? 2,
      range: item.weaponRange ?? "Corpo a Corpo",
      notes: item.weaponGrip ?? "",
      ammoEnabled: isRanged,
      ammoCurrent: isRanged ? cap : undefined,
      ammoMax: isRanged ? cap : undefined,
      supportsBurst: ammoInfo.supportsBurst,
      burstMode: false,
    };
    onUpdate((prev) => ({
      ...prev,
      attacks: [atk, ...prev.attacks],
      inventory: prev.inventory.map((i) =>
        i.id === item.id ? { ...i, linkedAttackId: atk.id } : i
      ),
    }));
    pushAppToast({
      variant: "success",
      title: `"${item.name}" enviado para a aba Combate`,
    });
  };

  return (
    <div className="space-y-5">
      {/* Patente, Prestígio & Limite de Crédito (Tabela 3.1 · Estilo C.R.I.S.) */}
      <div className="rounded-md border border-[#22222A] bg-[#0D0D11] p-4 space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pb-3 border-b border-[#22222A]">
          {/* 1. Pontos de Prestígio (PP) */}
          <div className="rounded-[3px] border border-[#22222A] bg-[#121217] p-2.5 space-y-1.5">
            <label
              htmlFor="vera-prestige-input"
              className="flex items-center justify-between gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#8E8E9E]"
            >
              <span className="inline-flex items-center gap-1">
                <Award className="h-3 w-3 text-amber-400" />
                Pontos de Prestígio
              </span>
              <span className="text-[9px] text-[#6E6E7E]">PP</span>
            </label>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  handlePrestigeChange(Math.max(0, prestigeMeta.prestigePoints - 5))
                }
                disabled={prestigeMeta.prestigePoints <= 0}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-[#292932] bg-[#1B1B21] text-[#ECECEF] hover:border-[#3E3E4B] disabled:opacity-35 transition-colors touch-manipulation"
                title="Diminuir 5 PP"
                aria-label="Diminuir Pontos de Prestígio"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <NumericInput
                id="vera-prestige-input"
                min={0}
                value={prestigeMeta.prestigePoints}
                onValueChange={handlePrestigeChange}
                aria-label="Pontos de Prestígio"
                className="h-8 w-full rounded-[3px] border border-[#292932] bg-[#09090B] px-2 font-mono text-sm font-bold text-center text-[#F4F4F5] tabular-nums focus:outline-none focus:border-[#525266]"
              />
              <button
                type="button"
                onClick={() => handlePrestigeChange(prestigeMeta.prestigePoints + 5)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-[#292932] bg-[#1B1B21] text-[#ECECEF] hover:border-[#3E3E4B] transition-colors touch-manipulation"
                title="Aumentar 5 PP"
                aria-label="Aumentar Pontos de Prestígio"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* 2. Patente (Dropdown editável) */}
          <div className="rounded-[3px] border border-[#22222A] bg-[#121217] p-2.5 space-y-1.5">
            <label
              htmlFor="vera-patente-select"
              className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#8E8E9E]"
            >
              <ShieldCheck className="h-3 w-3 text-sky-400" />
              <TermTooltip term="Patente" label="Patente" showIcon={false} />
            </label>
            <Select
              id="vera-patente-select"
              aria-label="Patente do agente"
              value={prestigeMeta.patente}
              onChange={(e) => handlePatenteChange(e.target.value as Patente)}
              className="h-8 text-xs font-semibold"
            >
              {PATENTES_ORDER.map((p) => (
                <option key={p} value={p}>
                  {p} ({PATENTE_DETAILS[p].minPrestige}+ PP)
                </option>
              ))}
            </Select>
          </div>

          {/* 3. Limite de Crédito (Dropdown editável com tooltip) */}
          <div
            className="rounded-[3px] border border-[#22222A] bg-[#121217] p-2.5 space-y-1.5"
            title={CREDIT_LIMIT_DESCRIPTIONS[prestigeMeta.creditLimit]}
          >
            <label
              htmlFor="vera-credit-select"
              className="flex items-center justify-between gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#8E8E9E]"
            >
              <span className="inline-flex items-center gap-1">
                <Coins className="h-3 w-3 text-emerald-400" />
                Limite de Crédito
              </span>
              {prestigeMeta.isCustomCredit && (
                <span
                  className="rounded-[2px] border border-amber-500/40 bg-amber-500/10 px-1 py-0.2 text-[9px] text-amber-300"
                  title={`Padrão da patente ${prestigeMeta.patente}: ${prestigeMeta.defaultCreditLimit}`}
                >
                  Ajustado
                </span>
              )}
            </label>
            <Select
              id="vera-credit-select"
              aria-label="Limite de Crédito"
              value={prestigeMeta.creditLimit}
              onChange={(e) =>
                handleCreditLimitChange(e.target.value as CreditLimit)
              }
              className="h-8 text-xs font-semibold"
            >
              {CREDIT_LIMITS_ORDER.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* Capacidade de Carga */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#8E8E9E]">
              <Weight className="h-3 w-3 text-zinc-400" />
              Capacidade de Carga · FOR {agent.attributes.FOR}
            </span>
            <p className="font-mono text-sm text-[#F4F4F5] mt-0.5 tabular-nums">
              <strong>{loadStats.usedSpaces}</strong> / {loadStats.maxSpaces}{" "}
              espaços{" "}
              <span className="text-xs text-[#6E6E7E]">
                (máx. absoluto {loadStats.absoluteMaxSpaces})
              </span>
              {loadStats.extraCarry > 0 && (
                <span className="text-xs text-emerald-400">
                  {" "}
                  +{loadStats.extraCarry} bônus
                </span>
              )}
            </p>
          </div>

          {loadStats.exceedsAbsoluteMax ? (
            <Badge variant="danger" className="gap-1">
              <AlertTriangle className="h-3 w-3" /> Acima do Limite 2×
            </Badge>
          ) : loadStats.isOverloaded ? (
            <Badge variant="warning" className="gap-1">
              <AlertTriangle className="h-3 w-3" /> Sobrecarregado (-5
              Def/Carga, -3m)
            </Badge>
          ) : (
            <Badge variant="success">Carga Normal</Badge>
          )}
        </div>

        {/* Architectural Load Bar */}
        <div className="h-1.5 w-full overflow-hidden rounded-sm bg-[#1A1A22]">
          <div
            className={cn(
              "h-full transition-all",
              loadStats.exceedsAbsoluteMax
                ? "bg-[#DC2626]"
                : loadStats.isOverloaded
                  ? "bg-[#D97706]"
                  : "bg-[#F4F4F5]"
            )}
            style={{
              width: `${Math.min(
                100,
                (loadStats.usedSpaces /
                  Math.max(1, loadStats.absoluteMaxSpaces)) *
                100
              )}%`,
            }}
          />
        </div>

        {/* Category Limits vs Patente (+ Bônus de Profissão) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono text-xs tabular-nums">
          {([1, 2, 3, 4] as const).map((cat) => {
            const count = loadStats.categoryCounts[cat];
            const limit = loadStats.categoryLimits[cat];
            const baseLimit = loadStats.baseCategoryLimits[cat];
            const exceeded = loadStats.categoryExceeded[cat];
            const hasProfBonus = loadStats.professionBonus.category === cat;
            const tooltipText = hasProfBonus
              ? `Base da Patente: ${baseLimit} · Profissão (${loadStats.professionBonus.trainingLabel}): +${loadStats.professionBonus.bonus}`
              : `Base da Patente (${prestigeMeta.patente}): ${baseLimit}`;

            return (
              <div
                key={cat}
                title={tooltipText}
                className={cn(
                  "rounded-sm border px-2.5 py-2 text-center transition-colors",
                  exceeded
                    ? "border-red-500/50 bg-red-600/10 text-red-300"
                    : hasProfBonus
                      ? "border-emerald-500/40 bg-emerald-500/[0.06] text-[#ECECEF]"
                      : "border-[#22222A] bg-[#121217] text-[#D4D4D8]"
                )}
              >
                <span className="text-[9px] uppercase tracking-wider text-[#6E6E7E] block">
                  <TermTooltip term="Categoria" label={`Cat ${ROMAN_CAT[cat]}`} />
                </span>
                <span className="font-bold text-sm">
                  {count}/{limit}
                </span>
                {hasProfBonus && (
                  <span className="mt-0.5 block font-mono text-[10px] font-semibold text-emerald-400">
                    +1 Profissão
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Optional Daily G.R. (Grau de Risco) & Overdose Tracker */}
      {hasRiskMedicinesInInventory && (
        <div
          className={cn(
            "rounded-md border p-3.5 space-y-2 transition-colors",
            isOverdoseAlert
              ? "border-red-500/60 bg-red-950/20"
              : "border-[#22222A] bg-[#0D0D11]"
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <Pill className="h-3.5 w-3.5 text-amber-400" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#D4D4D8]">
                G.R. Consumido no Dia (Remédios)
              </span>
              <Badge variant="outline" className="font-mono text-[10px]">
                USOS NO DIA: {dailyUses}
              </Badge>
              <Badge
                variant={isOverdoseAlert ? "danger" : "warning"}
                className="font-mono text-[10px]"
              >
                SOMA G.R.: {dailyGrSum}
              </Badge>
            </div>

            <div className="flex items-center gap-1.5 font-mono text-[10px]">
              <button
                type="button"
                onClick={() =>
                  onUpdate((prev) => ({
                    ...prev,
                    dailyMedicineUses: Math.max(
                      0,
                      (prev.dailyMedicineUses ?? 0) - 1
                    ),
                  }))
                }
                className="rounded-sm border border-[#22222A] bg-[#141419] px-2 py-0.5 text-[#A1A1AA] hover:text-[#F4F4F5]"
                title="Diminuir usos no dia"
              >
                -1 Uso
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdate((prev) => ({
                    ...prev,
                    dailyMedicineUses: (prev.dailyMedicineUses ?? 0) + 1,
                  }))
                }
                className="rounded-sm border border-[#22222A] bg-[#141419] px-2 py-0.5 text-[#A1A1AA] hover:text-[#F4F4F5]"
                title="Adicionar uso no dia"
              >
                +1 Uso
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdate((prev) => ({
                    ...prev,
                    dailyRiskGradeSum: Math.max(
                      0,
                      (prev.dailyRiskGradeSum ?? 0) - 1
                    ),
                  }))
                }
                className="rounded-sm border border-[#22222A] bg-[#141419] px-2 py-0.5 text-[#A1A1AA] hover:text-[#F4F4F5]"
                title="Diminuir G.R. acumulado"
              >
                -1 G.R.
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdate((prev) => ({
                    ...prev,
                    dailyRiskGradeSum: (prev.dailyRiskGradeSum ?? 0) + 1,
                  }))
                }
                className="rounded-sm border border-[#22222A] bg-[#141419] px-2 py-0.5 text-[#A1A1AA] hover:text-[#F4F4F5]"
                title="Somar +1 G.R."
              >
                +1 G.R.
              </button>
              {(dailyUses > 0 || dailyGrSum > 0) && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdate((prev) => ({
                      ...prev,
                      dailyMedicineUses: 0,
                      dailyRiskGradeSum: 0,
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-sm border border-[#22222A] bg-[#141419] px-2 py-0.5 text-[#8E8E9E] hover:text-[#F4F4F5]"
                  title="Zerar contador diário de G.R."
                >
                  <RotateCcw className="h-2.5 w-2.5" /> Zerar Dia
                </button>
              )}
            </div>
          </div>

          {isOverdoseAlert ? (
            <div className="flex items-center gap-2 rounded-sm border border-red-500/50 bg-red-600/15 px-3 py-1.5 text-xs text-red-200 font-mono">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-400" />
              <span>
                <strong>ALERTA DE OVERDOSE:</strong> {dailyUses} usos no dia e
                soma de G.R. = {dailyGrSum} (&ge; 3 usos e G.R. &ge; 7). Exige
                teste de Fortitude contra Overdose!
              </span>
            </div>
          ) : (
            <p className="font-mono text-[10px] text-[#8E8E9E]">
              Regra de Remédios (Grimório do Cataclisma): consumir 3 ou mais
              doses no mesmo dia cuja soma de Grau de Risco (G.R.) seja &ge; 7
              exige teste contra Overdose.
            </p>
          )}
        </div>
      )}

      {/* Search + Add Item Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E7E]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar itens do inventário..."
            className="h-9 pl-9 text-xs"
          />
        </div>
        <Button
          variant="primary"
          size="sm"
          onClick={() => setCatalogOpen(true)}
        >
          <Plus className="h-3.5 w-3.5" /> Adicionar Item
        </Button>
      </div>

      {/* 9-Type Filter Pills */}
      <div className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => setTypeFilter("todos")}
          className={cn(
            "rounded-sm border px-2.5 py-1 text-[11px] font-medium transition-colors",
            typeFilter === "todos"
              ? "border-[#F4F4F5] bg-[#16161C] text-[#F4F4F5]"
              : "border-[#22222A] bg-[#0D0D11] text-[#8E8E9E] hover:text-[#D4D4D8]"
          )}
        >
          Todos{" "}
          <span className="font-mono text-[10px] opacity-75">
            ({agent.inventory.length})
          </span>
        </button>

        {ITEM_CATEGORY_META.map((cat) => {
          const count = countsByType[cat.key];
          const active = typeFilter === cat.key;
          const vis = ITEM_CATEGORY_VISUALS[cat.key];
          const CatIcon = vis.icon;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => setTypeFilter(cat.key)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 text-[11px] font-medium transition-colors",
                active
                  ? "border-[#F4F4F5] bg-[#16161C] text-[#F4F4F5]"
                  : count > 0
                    ? "border-[#22222A] bg-[#0D0D11] text-[#D4D4D8] hover:border-[#32323E]"
                    : "border-[#1A1A22] bg-[#0B0B0F] text-[#52525E] hover:text-[#8E8E9E]"
              )}
            >
              <CatIcon className={cn("h-3 w-3", count > 0 || active ? "opacity-90" : "text-[#52525E]")} />
              {cat.shortLabel}{" "}
              <span className="font-mono text-[10px] opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Grouped 9-Category Inventory List */}
      {groupedInventory.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#2A2A35] bg-[#0C0C10]/90 p-10 text-center flex flex-col items-center justify-center space-y-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
            <Backpack className="h-6 w-6" />
          </div>
          <div className="space-y-1 max-w-md">
            <p className="text-sm font-semibold text-[#F4F4F5]">
              {agent.inventory.length === 0
                ? "Sua mochila de campo ainda está vazia"
                : "Nenhum item encontrado nesta categoria"}
            </p>
            <p className="text-xs text-[#8E8E9E] leading-relaxed">
              Adicione armas, coletes, kits de perícia, medicamentos ou itens amaldiçoados. O sistema calcula automaticamente seus espaços de carga e limites de Patente.
            </p>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setCatalogOpen(true)}
          >
            <Plus className="h-3.5 w-3.5" /> Adicionar Primeiro Item
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedInventory.map(({ meta, items }) => {
            const catVis = ITEM_CATEGORY_VISUALS[meta.key];
            const CatHeaderIcon = catVis.icon;
            return (
              <div key={meta.key}>
                <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={cn("inline-flex h-6 w-6 items-center justify-center rounded-md border", catVis.iconBoxCls)}>
                      <CatHeaderIcon className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="font-display text-sm font-bold tracking-tight text-zinc-100">
                      {meta.label}
                    </h3>
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300 tabular-nums">
                      {items.length}
                    </span>
                  </div>
                  <span className="hidden sm:inline font-mono text-[10px] text-zinc-400">
                    {Number(
                      items
                        .reduce((s, it) => s + it.spaces * Math.max(1, it.quantity), 0)
                        .toFixed(1)
                    )}{" "}
                    esp.
                  </span>
                </div>

                <div className="space-y-2.5">
                  {items.map((item) => {
                    const finalCat = calculateItemFinalCategory(item, agent.organization);
                    const modCount = item.modifications?.length ?? 0;
                    const curseCount = item.curses?.length ?? 0;
                    const accentElement =
                      item.element ?? item.curses?.[0]?.element;
                    const elemStyle = accentElement
                      ? ELEMENT_STYLES[accentElement]
                      : null;
                    const catKey = normalizeItemCategoryType(item);
                    const ItemRowIcon = getItemVisualIcon(item);
                  const canModifyItem =
                    modCount > 0 ||
                    curseCount > 0 ||
                    getCompatibleModifications(item, allModifications).length > 0 ||
                    getCompatibleCurses(item, allCurses).length > 0;

                    return (
                      <div
                        key={item.id}
                        className={cn(
                          "rounded-md border border-[#22222A] bg-[#0D0D11] hover:border-[#32323E] px-4 py-3.5 space-y-2 transition-colors",
                          elemStyle && cn("border-l-[3px]", elemStyle.borderLeft)
                        )}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2.5 sm:gap-3">
                          <div className="min-w-0 space-y-1 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={cn(
                                  "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border",
                                  catVis.iconBoxCls
                                )}
                              >
                                <ItemRowIcon className="h-3.5 w-3.5" />
                              </span>
                              <span className="font-display text-sm font-bold text-[#F4F4F5]">
                                {item.name}
                              </span>
                              {item.element && elemStyle && (
                                <span
                                  className={cn(
                                    "inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase",
                                    elemStyle.badge
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "h-1.5 w-1.5 rounded-full",
                                      elemStyle.dot
                                    )}
                                  />
                                  {item.element}
                                </span>
                              )}
                              <Badge
                                variant={
                                  finalCat > item.category ? "warning" : "outline"
                                }
                                className="font-mono text-[10px]"
                              >
                                CAT {ROMAN_CAT[finalCat]}
                                {finalCat !== item.category &&
                                  ` (base ${ROMAN_CAT[item.category]})`}
                              </Badge>
                              <Badge
                                variant="outline"
                                className="font-mono text-[10px]"
                              >
                                {Number(
                                  (item.spaces * Math.max(1, item.quantity)).toFixed(
                                    1
                                  )
                                )}{" "}
                                ESP.
                              </Badge>
                              {item.damageFormula && (
                                <Badge
                                  variant="outline"
                                  className="font-mono text-[10px] text-[#D4D4D8]"
                                >
                                  {item.damageFormula} · {item.threatRange ?? 20}
                                  /×{item.critMultiplier ?? 2}
                                </Badge>
                              )}
                              {item.defenseBonus ? (
                                <Badge
                                  variant="success"
                                  className="font-mono text-[10px]"
                                >
                                  +{item.defenseBonus} DEF
                                </Badge>
                              ) : null}
                              {catKey === "municao" && (
                                <Badge
                                  variant="warning"
                                  className="font-mono text-[10px]"
                                >
                                  {item.ammoShotsRemaining !== undefined
                                    ? `${item.ammoShotsRemaining} DISP.`
                                    : `${Math.max(1, item.quantity) *
                                    getAmmoShotsPerPack(item.name)
                                    } DISP.`}
                                </Badge>
                              )}
                              {item.carryBonus ? (
                                <Badge
                                  variant="success"
                                  className="font-mono text-[10px]"
                                >
                                  +{item.carryBonus} CARGA
                                </Badge>
                              ) : null}
                              {item.maxUses !== undefined && (
                                <Badge
                                  variant={
                                    (item.currentUses ?? item.maxUses) === 0
                                      ? "danger"
                                      : "outline"
                                  }
                                  className="font-mono text-[10px] text-sky-300 border-sky-500/40"
                                >
                                  Usos ({item.currentUses ?? item.maxUses}/
                                  {item.maxUses})
                                </Badge>
                              )}
                              {item.riskGrade !== undefined && (
                                <Badge
                                  variant="warning"
                                  className="font-mono text-[10px]"
                                >
                                  G.R. {item.riskGrade}
                                </Badge>
                              )}
                            </div>

                            {item.description && (
                              <p className="text-[13px] leading-relaxed text-[#A1A1AA]">
                                {item.description}
                              </p>
                            )}

                            {(modCount > 0 || curseCount > 0) && (
                              <div className="pt-1 flex flex-wrap gap-1.5">
                                {item.modifications?.map((m) => (
                                  <Badge
                                    key={m.id}
                                    variant="outline"
                                    className="font-mono text-[10px] text-[#D4D4D8] border-[#32323E] bg-[#16161C]"
                                  >
                                    MOD · {m.name}
                                  </Badge>
                                ))}
                                {item.curses?.map((c) => (
                                  <span
                                    key={c.id}
                                    className={cn(
                                      "inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] font-medium",
                                      ELEMENT_STYLES[c.element].badge
                                    )}
                                  >
                                    <span
                                      className={cn(
                                        "h-1.5 w-1.5 rounded-full",
                                        ELEMENT_STYLES[c.element].dot
                                      )}
                                    />
                                    {c.name} ({c.element})
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Item Action Controls */}
                          <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                            {/* Medicine Usos (2/2) quick controls */}
                            {item.maxUses !== undefined && (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => consumeMedicineDose(item)}
                                  disabled={
                                    (item.currentUses ?? item.maxUses) <= 0
                                  }
                                  className="rounded-sm border border-amber-500/40 bg-amber-500/10 px-2 py-1 font-mono text-[10px] text-amber-200 hover:bg-amber-500/20 disabled:opacity-35"
                                  title="Consumir 1 dose deste medicamento e somar o G.R. no contador diário"
                                >
                                  Usar Dose (
                                  {item.currentUses ?? item.maxUses}/
                                  {item.maxUses})
                                </button>
                                {(item.currentUses ?? item.maxUses) <
                                  item.maxUses && (
                                    <button
                                      type="button"
                                      onClick={() => restoreMedicineDoses(item)}
                                      className="rounded-sm border border-[#22222A] bg-[#141419] p-1 text-[#8E8E9E] hover:text-[#F4F4F5]"
                                      title="Restaurar usos (2/2)"
                                    >
                                      <RotateCcw className="h-3 w-3" />
                                    </button>
                                  )}
                              </div>
                            )}

                            {/* Quantity stepper */}
                            <div className="inline-flex items-center rounded-sm border border-[#22222A] bg-[#121217] font-mono text-[11px]">
                              <button
                                type="button"
                                onClick={() => adjustQuantity(item.id, -1)}
                                disabled={item.quantity <= 1}
                                className="px-1.5 py-1 text-[#8E8E9E] hover:text-[#F4F4F5] disabled:opacity-35"
                                title="Diminuir quantidade"
                              >
                                <Minus className="h-2.5 w-2.5" />
                              </button>
                              <span className="px-1.5 text-[#F4F4F5] tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => adjustQuantity(item.id, 1)}
                                className="px-1.5 py-1 text-[#8E8E9E] hover:text-[#F4F4F5]"
                                title="Aumentar quantidade"
                              >
                                <Plus className="h-2.5 w-2.5" />
                              </button>
                            </div>

                            {catKey === "arma" && item.damageFormula && (
                              <button
                                type="button"
                                onClick={() => sendWeaponToCombat(item)}
                                title="Enviar arma para a aba Combate (Ataques)"
                                className="rounded-sm border border-[#22222A] bg-[#141419] p-1.5 text-[#8E8E9E] hover:border-[#32323E] hover:text-[#F4F4F5] transition-colors"
                              >
                                <Swords className="h-3.5 w-3.5" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                setCurseError(null);
                                setEditingModsItemId(item.id);
                              }}
                              title="Modificações & Maldições"
                              className="rounded-sm border border-[#22222A] bg-[#141419] p-1.5 text-[#8E8E9E] hover:border-[#32323E] hover:text-[#F4F4F5] transition-colors"
                            >
                              <Wrench className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                onUpdate((prev) => ({
                                  ...prev,
                                  inventory: prev.inventory.map((i) =>
                                    i.id === item.id
                                      ? { ...i, equipped: !i.equipped }
                                      : i
                                  ),
                                }))
                              }
                              className={cn(
                                "rounded-sm border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors",
                                item.equipped
                                  ? "border-emerald-500/40 bg-emerald-600/10 text-emerald-300"
                                  : "border-[#22222A] bg-[#141419] text-[#8E8E9E] hover:border-[#32323E] hover:text-[#D4D4D8]"
                              )}
                            >
                              {item.equipped ? "Equipado" : "Equipar"}
                            </button>

                            <button
                              type="button"
                              onClick={() => setEditingItemModal(item)}
                              className="rounded-sm p-1.5 text-[#6E6E7E] hover:bg-[#16161C] hover:text-[#ECECEF] transition-colors"
                              title="Editar item"
                              aria-label={`Editar item ${item.name}`}
                            >
                              <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>

                          <button
                            type="button"
                            disabled={!canModifyItem}
                            onClick={() => {
                              setCurseError(null);
                              setEditingModsItemId(item.id);
                            }}
                            title={
                              canModifyItem
                                ? "Modificações & Maldições"
                                : "Este tipo de item não possui modificações ou maldições aplicáveis"
                            }
                            className="rounded-sm border border-[#22222A] bg-[#141419] p-1.5 text-[#8E8E9E] hover:border-[#32323E] hover:text-[#F4F4F5] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                          >
                            <Wrench className="h-3.5 w-3.5" />
                          </button>

                            <button
                              type="button"
                              onClick={() => {
                                const removed = item;
                                onUpdate((prev) => ({
                                  ...prev,
                                  inventory: prev.inventory.filter(
                                    (i) => i.id !== item.id
                                  ),
                                }));
                                pushAppToast({
                                  variant: "warning",
                                  title: `"${removed.name}" removido do inventário`,
                                  actionLabel: "Desfazer",
                                  onAction: () =>
                                    onUpdate((prev) => ({
                                      ...prev,
                                      inventory: prev.inventory.some(
                                        (i) => i.id === removed.id
                                      )
                                        ? prev.inventory
                                        : [removed, ...prev.inventory],
                                    })),
                                });
                              }}
                              className="rounded-sm p-1.5 text-[#6E6E7E] hover:bg-[#16161C] hover:text-red-400 transition-colors"
                              title="Remover item"
                              aria-label={`Remover item ${item.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2-Column 9-Category Catalog Modal (lazy) */}
      {catalogOpen && (
        <InventoryCatalogModal
          open={catalogOpen}
          onClose={() => setCatalogOpen(false)}
          agent={agent}
          onUpdate={onUpdate}
          initialTab={typeFilter === "todos" ? "todos" : typeFilter}
        />
      )}

      {/* Modal: Modificações & Maldições */}
      <Modal
        open={Boolean(editingItem)}
        onClose={() => {
          setEditingModsItemId(null);
          setCurseError(null);
        }}
        title={
          editingItem
            ? `Modificações & Maldições — ${editingItem.name}`
            : "Modificações & Maldições"
        }
        description={
          editingItemContext
            ? `Modificações para ${editingItemContext.label}`
            : undefined
        }
        maxWidth="max-w-3xl"
      >
        {editingItem && editingItemContext && (
          <div className="space-y-4">
            {/* Prévia do item final com as modificações/maldições aplicadas */}
            {(() => {
              const preview = computeModifiedItemPreview(editingItem);
              const finalCat = calculateItemFinalCategory(
                editingItem,
                agent.organization
              );
              const modDelta = (editingItem.modifications ?? []).reduce(
                (s, m) => s + (m.categoryIncrease ?? 1),
                0
              );
              const curseCount = editingItem.curses?.length ?? 0;
              const curseDelta = curseCount > 0 ? 2 + (curseCount - 1) : 0;
              return (
                <div className="rounded-[3px] border border-[#22222A] bg-[#0D0D11] px-4 py-3 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs tabular-nums">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className="font-mono text-[10px] text-[#ECECEF]"
                      >
                        {editingItemContext.label}
                      </Badge>
                      <span className="text-[#A1A1AA]">
                        Base Cat {ROMAN_CAT[editingItem.category]}
                        {modDelta > 0 ? ` + ${modDelta} mod` : ""}
                        {curseDelta > 0 ? ` + ${curseDelta} mald.` : ""}
                      </span>
                    </div>
                    <Badge
                      variant={
                        finalCat > editingItem.category ? "warning" : "default"
                      }
                    >
                      CATEGORIA FINAL: {ROMAN_CAT[finalCat]}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#22222A] pt-2 font-mono text-[11px] text-[#D4D4D8] tabular-nums">
                    <span className="text-[#8E8E9E] uppercase text-[10px]">
                      Prévia final:
                    </span>
                    {preview.damageFormula && (
                      <span>
                        Dano{" "}
                        <strong className="text-[#F4F4F5]">
                          {preview.damageFormula}
                          {preview.damageBonusDelta > 0
                            ? `+${preview.damageBonusDelta}`
                            : ""}
                        </strong>
                      </span>
                    )}
                    {preview.attackBonusDelta !== 0 && (
                      <span>
                        Ataque{" "}
                        <strong className="text-emerald-400">
                          +{preview.attackBonusDelta}
                        </strong>
                      </span>
                    )}
                    {preview.threatRange !== undefined && (
                      <span>
                        Crítico{" "}
                        <strong className="text-amber-300">
                          {preview.threatRange}/×{preview.critMultiplier ?? 2}
                        </strong>
                      </span>
                    )}
                    {preview.finalDefense !== undefined && (
                      <span>
                        Defesa{" "}
                        <strong className="text-emerald-400">
                          +{preview.finalDefense}
                        </strong>
                      </span>
                    )}
                    {preview.finalRd !== undefined && (
                      <span>
                        RD <strong className="text-sky-300">{preview.finalRd}</strong>
                      </span>
                    )}
                    {preview.accessoryBonusLabel && (
                      <span className="text-emerald-400 font-semibold">
                        {preview.accessoryBonusLabel}
                      </span>
                    )}
                    <span>
                      Espaços{" "}
                      <strong
                        className={cn(
                          preview.finalSpaces !== editingItem.spaces
                            ? "text-amber-300"
                            : "text-[#F4F4F5]"
                        )}
                      >
                        {preview.finalSpaces}
                      </strong>
                    </span>
                  </div>
                </div>
              );
            })()}

            {curseError && (
              <div className="rounded-sm border border-red-500/50 bg-red-600/10 p-3 text-xs text-red-300">
                {curseError}
              </div>
            )}

            {/* Modificações legadas incompatíveis já presentes na ficha (permite remover sem quebrar) */}
            {editingLegacyMods.length > 0 && (
              <div className="rounded-sm border border-amber-500/40 bg-amber-500/10 p-3 space-y-2">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Modificações incompatíveis salvas anteriormente (clique para remover)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {editingLegacyMods.map((lm) => (
                    <button
                      key={lm.id}
                      type="button"
                      onClick={() => removeExactModFromItem(editingItem.id, lm.id)}
                      className="inline-flex items-center gap-1.5 rounded-sm border border-amber-500/40 bg-[#0D0D11] px-2 py-1 font-mono text-[11px] text-amber-200 hover:border-red-400 hover:text-red-300 transition-colors"
                      title="Remover modificação incompatível"
                    >
                      <span>{lm.name}</span>
                      <Trash2 className="h-3 w-3" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#8E8E9E]">
                Modificações para {editingItemContext.label} (+1 Categoria cada ·{" "}
                {editingCompatibleMods.length} compatíveis)
              </h4>
              {editingCompatibleMods.length === 0 ? (
                <div className="rounded-sm border border-dashed border-[#22222A] bg-[#0D0D11] p-4 text-center text-xs text-[#8E8E9E]">
                  Este tipo de item não possui modificações aplicáveis.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                  {editingCompatibleMods.map((entry) => {
                    const { mod, appliedCount, canApply, blockedReason, maxApplications } = entry;
                    const active = appliedCount > 0;
                    const blocked = !active && !canApply;
                    const canAddSecond = active && canApply && maxApplications > 1;

                    return (
                      <div
                        key={mod.id}
                        className={cn(
                          "rounded-sm border p-2.5 text-left transition-colors",
                          active
                            ? "border-[#F4F4F5] bg-[#16161C] text-[#F4F4F5]"
                            : blocked
                            ? "border-[#22222A] bg-[#0B0B0F] text-[#71717A] opacity-65"
                            : "border-[#22222A] bg-[#0D0D11] text-[#D4D4D8] hover:border-[#32323E]"
                        )}
                      >
                        <button
                          type="button"
                          disabled={blocked}
                          title={blockedReason}
                          onClick={() => {
                            if (active && !canAddSecond) {
                              removeModFromItem(editingItem.id, mod.id);
                            } else if (canApply) {
                              addModOnItem(
                                editingItem.id,
                                buildAppliedModificationEntry(
                                  mod,
                                  editingItem.modifications
                                )
                              );
                            }
                          }}
                          className={cn(
                            "w-full text-left",
                            blocked && "cursor-not-allowed"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="text-xs font-semibold truncate">
                                {mod.name}
                              </span>
                              {maxApplications > 1 && appliedCount > 0 && (
                                <span className="font-mono text-[10px] text-emerald-400">
                                  ({appliedCount}/{maxApplications})
                                </span>
                              )}
                              <SourceBadge source={mod.source} />
                            </div>
                            <span className="font-mono text-[9px] uppercase text-[#6E6E7E] shrink-0">
                              {active
                                ? canAddSecond
                                  ? "+ 2ª Função"
                                  : "Aplicada"
                                : blocked
                                ? "Bloqueada"
                                : mod.appliesTo}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#8E8E9E] mt-1 leading-snug">
                            {mod.description}
                          </p>
                          {blockedReason && (
                            <p className="font-mono text-[10px] text-amber-300/90 mt-1">
                              {blockedReason}
                            </p>
                          )}
                        </button>
                        {canAddSecond && (
                          <div className="mt-1.5 flex items-center justify-end gap-1.5 border-t border-[#22222A] pt-1.5">
                            <button
                              type="button"
                              onClick={() => removeModFromItem(editingItem.id, mod.id)}
                              className="font-mono text-[10px] text-[#8E8E9E] hover:text-red-400"
                            >
                              Remover 1ª
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Maldições legadas incompatíveis */}
            {editingLegacyCurses.length > 0 && (
              <div className="rounded-sm border border-amber-500/40 bg-amber-500/10 p-3 space-y-2">
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Maldições incompatíveis salvas anteriormente (clique para remover)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {editingLegacyCurses.map((lc) => (
                    <button
                      key={lc.id}
                      type="button"
                      onClick={() => toggleCurseOnItem(editingItem.id, lc)}
                      className="inline-flex items-center gap-1.5 rounded-sm border border-amber-500/40 bg-[#0D0D11] px-2 py-1 font-mono text-[11px] text-amber-200 hover:border-red-400 hover:text-red-300 transition-colors"
                      title="Remover maldição incompatível"
                    >
                      <span>
                        {lc.name} ({lc.element})
                      </span>
                      <Trash2 className="h-3 w-3" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#8E8E9E]">
                Maldições (+2 Cat na 1ª, +1 nas demais · {editingCompatibleCurses.length}{" "}
                compatíveis · Bloqueia Sangue↔Morte e Conhecimento↔Energia)
              </h4>
              {editingCompatibleCurses.length === 0 ? (
                <div className="rounded-sm border border-dashed border-[#22222A] bg-[#0D0D11] p-4 text-center text-xs text-[#8E8E9E]">
                  Este tipo de item não possui maldições aplicáveis.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                  {editingCompatibleCurses.map((entry) => {
                    const { curse, applied: active, canApply, blockedReason } = entry;
                    const blocked = !active && !canApply;
                    const st = ELEMENT_STYLES[curse.element];
                    return (
                      <button
                        key={curse.id}
                        type="button"
                        disabled={blocked}
                        title={blockedReason}
                        onClick={() =>
                          toggleCurseOnItem(editingItem.id, {
                            id: curse.id,
                            name: curse.name,
                            element: curse.element,
                            description: curse.description,
                          })
                        }
                        className={cn(
                          "rounded-sm border border-l-[3px] p-2.5 text-left transition-colors",
                          st.borderLeft,
                          active
                            ? st.badge
                            : blocked
                            ? "border-[#22222A] bg-[#0B0B0F] text-[#71717A] opacity-60 cursor-not-allowed"
                            : "border-[#22222A] bg-[#0D0D11] text-[#D4D4D8] hover:border-[#32323E]"
                        )}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="text-xs font-semibold truncate">
                              {curse.name}
                            </span>
                            <SourceBadge source={curse.source} />
                          </div>
                          <span className="font-mono text-[9px] uppercase shrink-0">
                            {curse.element}
                          </span>
                        </div>
                        <p className="text-[11px] opacity-80 mt-1 leading-snug">
                          {curse.description}
                        </p>
                        {blockedReason && (
                          <p className="font-mono text-[10px] text-red-300 mt-1">
                            {blockedReason}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-[#22222A]">
              <Button
                variant="primary"
                onClick={() => {
                  setEditingModsItemId(null);
                  setCurseError(null);
                }}
              >
                Concluir
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {editingItemModal && (
        <EditInventoryItemModal
          item={editingItemModal}
          enabledSources={agent.enabledSources}
          homebrewModifications={homebrew.modifications}
          homebrewCurses={homebrew.curses}
          onClose={() => setEditingItemModal(null)}
        onSave={(updated, { syncCombat }) =>
          onUpdate((prev) => {
            if (!syncCombat) {
              return {
                ...prev,
                inventory: prev.inventory.map((i) =>
                  i.id === updated.id ? updated : i
                ),
              };
            }

            const prevItem = prev.inventory.find((i) => i.id === updated.id);
            const existingAttack =
              prev.attacks.find(
                (a) =>
                  (updated.linkedAttackId && a.id === updated.linkedAttackId) ||
                  (prevItem?.linkedAttackId &&
                    a.id === prevItem.linkedAttackId) ||
                  (prevItem &&
                    a.name.toLowerCase() === prevItem.name.toLowerCase())
              ) ?? undefined;

            const syncedAttack = buildSyncedAttackFromWeapon(
              updated,
              existingAttack
            );
            const itemWithLink: InventoryItem = {
              ...updated,
              linkedAttackId: syncedAttack.id,
            };

            const nextAttacks = existingAttack
              ? prev.attacks.map((a) =>
                a.id === existingAttack.id ? syncedAttack : a
              )
              : [syncedAttack, ...prev.attacks];

            return {
              ...prev,
              inventory: prev.inventory.map((i) =>
                i.id === itemWithLink.id ? itemWithLink : i
              ),
              attacks: nextAttacks,
            };
          })
        }
        />
      )}
    </div>
  );
}
