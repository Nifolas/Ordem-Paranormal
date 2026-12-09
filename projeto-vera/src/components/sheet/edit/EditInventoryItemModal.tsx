"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Plus,
  Search,
  Sparkles,
  Swords,
  Trash2,
} from "lucide-react";
import type {
  AppliedCurse,
  AppliedModification,
  AttributeKey,
  ContentSource,
  CurseDefinition,
  InventoryItem,
  ItemCategory,
  ItemCategoryType,
  ItemSheetBonus,
  ItemSheetBonusTarget,
  ModificationDefinition,
  ParanormalElement,
  SkillKey,
} from "@/types/ordem";
import { BASE_CURSES, BASE_MODIFICATIONS } from "@/data/equipment";
import { COMMUNITY_CURSES, COMMUNITY_MODIFICATIONS } from "@/data/supplements";
import { SKILLS_LIST } from "@/data/skills";
import { filterByEnabledSources } from "@/lib/sources";
import {
  buildAppliedModificationEntry,
  detectItemModContext,
  getCompatibleCurses,
  getCompatibleModifications,
  getLegacyIncompatibleCurses,
  getLegacyIncompatibleModifications,
} from "@/lib/equipment-mods";
import {
  calculateItemFinalCategory,
  normalizeItemCategoryType,
} from "@/lib/ordem-rules";
import {
  CANONICAL_ELEMENTS,
  sortByElementThenName,
} from "@/lib/element-order";
import { cn, generateId } from "@/lib/utils";
import {
  BONUS_TARGET_OPTIONS,
  computeKnownModEffects,
  computeModifiedItemPreview,
  DAMAGE_TYPE_SUGGESTIONS,
} from "@/components/sheet/edit/item-editor-helpers";
import { Badge, Button, Input, Modal, Textarea } from "@/components/ui/primitives";

export type ItemEditorTab = "geral" | "atributos" | "mods" | "bonus";
type LogicalItemKind =
  | "arma"
  | "protecao"
  | "vestimenta"
  | "utensilio"
  | "municao"
  | "explosivo"
  | "medicamento"
  | "operacional"
  | "amaldicoado";

const ROMAN_CAT = ["0", "I", "II", "III", "IV"];
const ATTRIBUTES: AttributeKey[] = ["AGI", "FOR", "INT", "PRE", "VIG"];

const LOGICAL_KIND_OPTIONS: { value: LogicalItemKind; label: string }[] = [
  { value: "arma", label: "Arma" },
  { value: "protecao", label: "Proteção / Escudo" },
  { value: "vestimenta", label: "Vestimenta" },
  { value: "utensilio", label: "Utensílio" },
  { value: "municao", label: "Munição" },
  { value: "explosivo", label: "Explosivo" },
  { value: "medicamento", label: "Medicamento" },
  { value: "operacional", label: "Equipamento Geral" },
  { value: "amaldicoado", label: "Item Amaldiçoado / Paranormal" },
];

function inferLogicalKind(item: InventoryItem): LogicalItemKind {
  const cat = normalizeItemCategoryType(item);
  if (cat === "arma") return "arma";
  if (cat === "protecao") return "protecao";
  if (cat === "municao") return "municao";
  if (cat === "explosivo") return "explosivo";
  if (cat === "medicamento") return "medicamento";
  if (cat === "amaldicoado" || cat === "paranormal") return "amaldicoado";
  if (cat === "acessorio") {
    if (/vestimenta|traje|jaqueta|roupa|colete|luva|bota|capa|anel|colar/i.test(item.name)) {
      return "vestimenta";
    }
    return "utensilio";
  }
  return "operacional";
}

function logicalKindToStorageType(kind: LogicalItemKind): ItemCategoryType {
  if (kind === "vestimenta" || kind === "utensilio") return "acessorio";
  return kind;
}

interface EditInventoryItemModalProps {
  item: InventoryItem | null;
  initialTab?: ItemEditorTab;
  enabledSources?: ContentSource[];
  homebrewModifications?: ModificationDefinition[];
  homebrewCurses?: CurseDefinition[];
  onClose: () => void;
  onSave: (
    updated: InventoryItem,
    options: { syncCombat: boolean }
  ) => void;
}

export function EditInventoryItemModal({
  item,
  initialTab = "geral",
  enabledSources,
  homebrewModifications,
  homebrewCurses,
  onClose,
  onSave,
}: EditInventoryItemModalProps) {
  const [activeTab, setActiveTab] = useState<ItemEditorTab>(initialTab);

  // Aba 1: Geral
  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [kind, setKind] = useState<LogicalItemKind>("operacional");
  const [category, setCategory] = useState<ItemCategory>(0);
  const [useCatOverride, setUseCatOverride] = useState(false);
  const [catOverrideValue, setCatOverrideValue] = useState<ItemCategory>(0);
  const [spaces, setSpaces] = useState("1");
  const [quantity, setQuantity] = useState("1");
  const [currentUses, setCurrentUses] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [equipped, setEquipped] = useState(false);
  const [masterNotes, setMasterNotes] = useState("");
  const [description, setDescription] = useState("");

  // Aba 2: Atributos do Item
  const [weaponCategory, setWeaponCategory] = useState<"Simples" | "Tática" | "Pesada">("Simples");
  const [weaponGrip, setWeaponGrip] = useState("Uma mão");
  const [weaponSubtype, setWeaponSubtype] = useState<"Corpo a corpo" | "Disparo" | "Fogo" | "Arremesso">("Corpo a corpo");
  const [weaponRange, setWeaponRange] = useState<NonNullable<InventoryItem["weaponRange"]>>("Corpo a Corpo");
  const [isAutomatic, setIsAutomatic] = useState(false);
  const [attackSkill, setAttackSkill] = useState<SkillKey>("luta");
  const [attackAttr, setAttackAttr] = useState<string>("");
  const [attackBonus, setAttackBonus] = useState("0");
  const [damageFormula, setDamageFormula] = useState("1d6");
  const [damageBonus, setDamageBonus] = useState("0");
  const [damageType, setDamageType] = useState("Corte");
  const [threatRange, setThreatRange] = useState("20");
  const [critMultiplier, setCritMultiplier] = useState("2");
  const [syncCombat, setSyncCombat] = useState(true);

  const [protectionClass, setProtectionClass] = useState<"Leve" | "Pesada" | "Escudo">("Leve");
  const [defenseBonus, setDefenseBonus] = useState("0");
  const [rdBonus, setRdBonus] = useState("0");
  const [carryBonus, setCarryBonus] = useState("0");
  const [protectionPenalty, setProtectionPenalty] = useState("");

  const [accessorySkill, setAccessorySkill] = useState<string>("");
  const [accessorySkillBonus, setAccessorySkillBonus] = useState("2");
  const [accessoryExtraSkill, setAccessoryExtraSkill] = useState<string>("");
  const [accessoryExtraSkillBonus, setAccessoryExtraSkillBonus] = useState("2");

  const [element, setElement] = useState<string>("");
  const [paranormalCostNote, setParanormalCostNote] = useState("");

  // Aba 3: Modificações & Maldições
  const [modifications, setModifications] = useState<AppliedModification[]>([]);
  const [curses, setCurses] = useState<AppliedCurse[]>([]);
  const [modSearch, setModSearch] = useState("");
  const [modCatalogMode, setModCatalogMode] = useState<"mods" | "curses" | "custom">("mods");
  const [customEntryKind, setCustomEntryKind] = useState<"mod" | "curse">("mod");
  const [customEntryName, setCustomEntryName] = useState("");
  const [customEntryElement, setCustomEntryElement] = useState<ParanormalElement>("Sangue");
  const [customEntryCatInc, setCustomEntryCatInc] = useState("1");
  const [customEntryDesc, setCustomEntryDesc] = useState("");

  // Aba 4: Bônus na Ficha
  const [sheetBonuses, setSheetBonuses] = useState<ItemSheetBonus[]>([]);

  useEffect(() => {
    if (!item) return;
    setActiveTab(initialTab);
    const detected = inferLogicalKind(item);
    const detectedCtx = detectItemModContext(item);
    setName(item.name);
    setSubtitle(item.subtitle ?? "");
    setKind(detected);
    setCategory(item.category ?? 0);
    setUseCatOverride(
      item.categoryOverride !== null && item.categoryOverride !== undefined
    );
    setCatOverrideValue(item.categoryOverride ?? item.category ?? 0);
    setSpaces(String(item.spaces ?? 1));
    setQuantity(String(item.quantity ?? 1));
    setCurrentUses(
      item.currentUses !== undefined ? String(item.currentUses) : ""
    );
    setMaxUses(item.maxUses !== undefined ? String(item.maxUses) : "");
    setEquipped(Boolean(item.equipped));
    setMasterNotes(item.masterNotes ?? "");
    setDescription(item.description ?? "");

    setWeaponCategory(item.weaponCategory ?? "Simples");
    setWeaponGrip(item.weaponGrip ?? "Uma mão");
    setWeaponSubtype(
      item.weaponSubtype ??
        (detectedCtx.target === "arma_fogo"
          ? "Fogo"
          : detectedCtx.target === "arma_disparo"
          ? "Disparo"
          : "Corpo a corpo")
    );
    setWeaponRange(item.weaponRange ?? "Corpo a Corpo");
    setIsAutomatic(Boolean(item.isAutomatic ?? detectedCtx.isNativelyAutomatic));
    setAttackSkill(item.skill ?? "luta");
    setAttackAttr(item.attackAttribute ?? "");
    setAttackBonus(String(item.attackBonus ?? 0));
    setDamageFormula(item.damageFormula ?? "1d6");
    setDamageBonus(String(item.damageBonus ?? 0));
    setDamageType(item.damageType ?? "Corte");
    setThreatRange(String(item.threatRange ?? 20));
    setCritMultiplier(String(item.critMultiplier ?? 2));
    setSyncCombat(detected === "arma");

    setProtectionClass(
      item.protectionClass ??
        (detectedCtx.protectionSubtype === "escudo"
          ? "Escudo"
          : detectedCtx.protectionSubtype === "protecao_pesada"
          ? "Pesada"
          : "Leve")
    );
    setDefenseBonus(String(item.defenseBonus ?? 0));
    setRdBonus(String(item.rdBonus ?? 0));
    setCarryBonus(String(item.carryBonus ?? 0));
    setProtectionPenalty(item.protectionPenalty ?? "");

    setAccessorySkill(item.accessorySkill ?? "");
    setAccessorySkillBonus(String(item.accessorySkillBonus ?? 2));
    setAccessoryExtraSkill(item.accessoryExtraSkill ?? "");
    setAccessoryExtraSkillBonus(String(item.accessoryExtraSkillBonus ?? 2));

    setElement(item.element ?? "");
    setParanormalCostNote(item.paranormalCostNote ?? "");

    setModifications(item.modifications ?? []);
    setCurses(item.curses ?? []);
    setModSearch("");
    setSheetBonuses(item.sheetBonuses ?? []);
  }, [item, initialTab]);

  const allCompendiumMods = useMemo(
    () => [
      ...(homebrewModifications ?? []),
      ...BASE_MODIFICATIONS,
      ...filterByEnabledSources(COMMUNITY_MODIFICATIONS, enabledSources),
    ],
    [homebrewModifications, enabledSources]
  );

  const allCompendiumCurses = useMemo(
    () =>
      sortByElementThenName([
        ...(homebrewCurses ?? []),
        ...BASE_CURSES,
        ...filterByEnabledSources(COMMUNITY_CURSES, enabledSources),
      ]),
    [homebrewCurses, enabledSources]
  );

  const draftItemForMods = useMemo<InventoryItem | null>(() => {
    if (!item) return null;
    const storageType = logicalKindToStorageType(kind);
    return {
      ...item,
      name: name.trim() || item.name,
      type:
        kind === "amaldicoado" && normalizeItemCategoryType(item) === "paranormal"
          ? "paranormal"
          : storageType,
      description,
      weaponSubtype: kind === "arma" ? weaponSubtype : item.weaponSubtype,
      weaponGrip: kind === "arma" ? weaponGrip : item.weaponGrip,
      weaponRange: kind === "arma" ? weaponRange : item.weaponRange,
      isAutomatic: kind === "arma" ? isAutomatic : item.isAutomatic,
      damageType: kind === "arma" ? damageType : item.damageType,
      protectionClass: kind === "protecao" ? protectionClass : item.protectionClass,
      isShield: kind === "protecao" ? protectionClass === "Escudo" : item.isShield,
      modifications,
      curses,
    };
  }, [
    item,
    name,
    kind,
    description,
    weaponSubtype,
    weaponGrip,
    weaponRange,
    isAutomatic,
    damageType,
    protectionClass,
    modifications,
    curses,
  ]);

  const draftModContext = useMemo(
    () => (draftItemForMods ? detectItemModContext(draftItemForMods) : null),
    [draftItemForMods]
  );

  const compatibleMods = useMemo(
    () =>
      draftItemForMods
        ? getCompatibleModifications(draftItemForMods, allCompendiumMods)
        : [],
    [draftItemForMods, allCompendiumMods]
  );

  const legacyIncompatibleModIds = useMemo(() => {
    if (!draftItemForMods) return new Set<string>();
    return new Set(
      getLegacyIncompatibleModifications(draftItemForMods, allCompendiumMods).map(
        (m) => m.id
      )
    );
  }, [draftItemForMods, allCompendiumMods]);

  const compatibleCurses = useMemo(
    () =>
      draftItemForMods
        ? getCompatibleCurses(draftItemForMods, allCompendiumCurses)
        : [],
    [draftItemForMods, allCompendiumCurses]
  );

  const legacyIncompatibleCurseIds = useMemo(() => {
    if (!draftItemForMods) return new Set<string>();
    return new Set(
      getLegacyIncompatibleCurses(draftItemForMods, allCompendiumCurses).map(
        (c) => c.id
      )
    );
  }, [draftItemForMods, allCompendiumCurses]);

  const filteredMods = useMemo(() => {
    const q = modSearch.trim().toLowerCase();
    return compatibleMods.filter(
      ({ mod }) =>
        !q ||
        mod.name.toLowerCase().includes(q) ||
        mod.appliesTo.toLowerCase().includes(q) ||
        mod.description.toLowerCase().includes(q)
    );
  }, [compatibleMods, modSearch]);

  const filteredCurses = useMemo(() => {
    const q = modSearch.trim().toLowerCase();
    return compatibleCurses.filter(
      ({ curse }) =>
        !q ||
        curse.name.toLowerCase().includes(q) ||
        curse.element.toLowerCase().includes(q) ||
        curse.description.toLowerCase().includes(q)
    );
  }, [compatibleCurses, modSearch]);

  const knownModEffects = useMemo(
    () => computeKnownModEffects(modifications),
    [modifications]
  );

  const previewFinalCategory = useMemo(() => {
    if (!item) return 0 as ItemCategory;
    return calculateItemFinalCategory({
      ...item,
      category,
      categoryOverride: useCatOverride ? catOverrideValue : null,
      modifications,
      curses,
    });
  }, [item, category, useCatOverride, catOverrideValue, modifications, curses]);

  const parseFloatSafe = (val: string, fallback: number) => {
    const n = Number.parseFloat(val.replace(",", ".").trim());
    return Number.isFinite(n) ? n : fallback;
  };

  const parseIntSafe = (val: string, fallback: number) => {
    const n = Number.parseInt(val.trim(), 10);
    return Number.isFinite(n) ? n : fallback;
  };

  const handleAddCustomModOrCurse = () => {
    const cleanName = customEntryName.trim();
    if (!cleanName) return;
    const catInc = parseIntSafe(customEntryCatInc, 1);

    if (customEntryKind === "mod") {
      setModifications((prev) => [
        ...prev,
        {
          id: generateId("cmod"),
          name: cleanName,
          description: customEntryDesc.trim() || "Modificação customizada.",
          categoryIncrease: catInc,
        },
      ]);
    } else {
      setCurses((prev) => [
        ...prev,
        {
          id: generateId("ccurse"),
          name: cleanName,
          element: customEntryElement,
          description: customEntryDesc.trim() || "Maldição customizada.",
          categoryIncrease: catInc,
        },
      ]);
    }
    setCustomEntryName("");
    setCustomEntryDesc("");
    setCustomEntryCatInc("1");
  };

  const handleAddBonusRow = () => {
    setSheetBonuses((prev) => [
      ...prev,
      {
        id: generateId("ibonus"),
        target: "skill",
        skillKey: "fortitude",
        value: 2,
        note: "",
      },
    ]);
  };

  const updateBonusRow = (
    id: string,
    patch: Partial<ItemSheetBonus>
  ) => {
    setSheetBonuses((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!item) return;

    const storageType = logicalKindToStorageType(kind);
    const parsedMaxUses =
      maxUses.trim() !== "" ? Math.max(0, parseIntSafe(maxUses, 0)) : undefined;
    const parsedCurUses =
      currentUses.trim() !== ""
        ? Math.max(0, parseIntSafe(currentUses, 0))
        : undefined;

    const updated: InventoryItem = {
      ...item,
      name: name.trim() || item.name,
      subtitle: subtitle.trim() || undefined,
      type: storageType,
      category,
      categoryOverride: useCatOverride ? catOverrideValue : null,
      spaces: Math.max(0, parseFloatSafe(spaces, item.spaces ?? 1)),
      quantity: Math.max(1, parseIntSafe(quantity, item.quantity ?? 1)),
      currentUses: parsedCurUses,
      maxUses: parsedMaxUses,
      equipped,
      masterNotes: masterNotes.trim() || undefined,
      description: description.trim(),

      // Arma
      weaponCategory: kind === "arma" ? weaponCategory : item.weaponCategory,
      weaponGrip: kind === "arma" ? weaponGrip : item.weaponGrip,
      weaponSubtype: kind === "arma" ? weaponSubtype : item.weaponSubtype,
      weaponRange: kind === "arma" ? weaponRange : item.weaponRange,
      isAutomatic:
        kind === "arma" && weaponSubtype === "Fogo"
          ? isAutomatic
          : kind === "arma"
          ? false
          : item.isAutomatic,
      skill: kind === "arma" ? attackSkill : item.skill,
      attackAttribute:
        kind === "arma" && attackAttr
          ? (attackAttr as AttributeKey)
          : undefined,
      attackBonus: kind === "arma" ? parseIntSafe(attackBonus, 0) : item.attackBonus,
      damageFormula:
        kind === "arma" ? damageFormula.trim() || "1d6" : item.damageFormula,
      damageBonus: kind === "arma" ? parseIntSafe(damageBonus, 0) : item.damageBonus,
      damageType:
        kind === "arma" ? damageType.trim() || "Impacto" : item.damageType,
      threatRange:
        kind === "arma"
          ? Math.max(1, Math.min(20, parseIntSafe(threatRange, 20)))
          : item.threatRange,
      critMultiplier:
        kind === "arma"
          ? Math.max(2, Math.min(10, parseIntSafe(critMultiplier, 2)))
          : item.critMultiplier,

      // Proteção
      protectionClass:
        kind === "protecao" ? protectionClass : item.protectionClass,
      isShield: kind === "protecao" ? protectionClass === "Escudo" : item.isShield,
      defenseBonus: parseIntSafe(defenseBonus, 0),
      rdBonus: parseIntSafe(rdBonus, 0),
      carryBonus: parseIntSafe(carryBonus, 0),
      protectionPenalty:
        kind === "protecao" ? protectionPenalty.trim() || undefined : item.protectionPenalty,

      // Vestimenta / Utensílio
      accessorySkill:
        (kind === "vestimenta" || kind === "utensilio") && accessorySkill
          ? (accessorySkill as SkillKey)
          : undefined,
      accessorySkillBonus:
        (kind === "vestimenta" || kind === "utensilio") && accessorySkill
          ? parseIntSafe(accessorySkillBonus, 2)
          : undefined,
      accessoryExtraSkill:
        (kind === "vestimenta" || kind === "utensilio") && accessoryExtraSkill
          ? (accessoryExtraSkill as SkillKey)
          : undefined,
      accessoryExtraSkillBonus:
        (kind === "vestimenta" || kind === "utensilio") && accessoryExtraSkill
          ? parseIntSafe(accessoryExtraSkillBonus, 2)
          : undefined,

      // Amaldiçoado / Paranormal
      element: element ? (element as ParanormalElement) : undefined,
      paranormalCostNote: paranormalCostNote.trim() || undefined,

      // Mods, Maldições & Bônus ativos
      modifications,
      curses,
      sheetBonuses,
    };

    onSave(updated, { syncCombat: kind === "arma" && syncCombat });
    onClose();
  };

  const fieldCls =
    "h-9 w-full rounded-[3px] border border-[#292932] bg-[#1B1B21] px-2.5 text-xs text-[#ECECEF] focus:outline-none focus:border-[#3E3E4B]";

  return (
    <Modal
      open={Boolean(item)}
      onClose={onClose}
      title={name || "Editar Item do Inventário"}
      description={`Categoria Final: ${ROMAN_CAT[previewFinalCategory]} · ${modifications.length} mod(s) · ${curses.length} maldição(ões) · ${sheetBonuses.length} bônus ativo(s)`}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Abas internas limpas */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-[3px] border border-[#292932] bg-[#0D0D10] p-1">
          {(
            [
              { id: "geral", label: "Geral" },
              { id: "atributos", label: "Atributos" },
              {
                id: "mods",
                label: `Mods & Maldições (${modifications.length + curses.length})`,
              },
              {
                id: "bonus",
                label: `Bônus (${sheetBonuses.length})`,
              },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={cn(
                "rounded-[2px] px-2 py-1.5 text-[11px] font-medium transition-colors truncate",
                activeTab === t.id
                  ? "bg-[#1B1B21] text-[#ECECEF] border border-[#3E3E4B]"
                  : "text-[#9A9AA6] hover:text-[#ECECEF] border border-transparent"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ================= ABA 1: GERAL ================= */}
        {activeTab === "geral" && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                  Nome do Item
                </label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                  Subtítulo / Apelido (opcional)
                </label>
                <Input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Ex.: Revólver do meu pai, Edição do Mestre..."
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                  Tipo de Item
                </label>
                <select
                  value={kind}
                  onChange={(e) => setKind(e.target.value as LogicalItemKind)}
                  className={fieldCls}
                >
                  {LOGICAL_KIND_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                  Categoria Base
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(Number(e.target.value) as ItemCategory)
                  }
                  className={fieldCls}
                >
                  <option value={0}>0</option>
                  <option value={1}>I</option>
                  <option value={2}>II</option>
                  <option value={3}>III</option>
                  <option value={4}>IV</option>
                </select>
              </div>
            </div>

            {/* Resumo de categoria automática + sobrescrita manual */}
            <div className="rounded-[3px] border border-[#292932] bg-[#0D0D10] p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                    Categoria Final:
                  </span>
                  <Badge variant="default" className="font-mono text-[11px]">
                    Cat. {ROMAN_CAT[previewFinalCategory]}
                  </Badge>
                </div>
                <p className="text-[11px] text-[#6E6E7A]">
                  Base {ROMAN_CAT[category]} + {modifications.length} mod(s) +{" "}
                  {curses.length > 0 ? 2 + (curses.length - 1) : 0} maldição(ões)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label className="flex items-center gap-1.5 text-[11px] text-[#9A9AA6]">
                  <input
                    type="checkbox"
                    checked={useCatOverride}
                    onChange={(e) => setUseCatOverride(e.target.checked)}
                    className="rounded-[2px]"
                  />
                  Sobrescrever manualmente
                </label>
                {useCatOverride && (
                  <select
                    value={catOverrideValue}
                    onChange={(e) =>
                      setCatOverrideValue(Number(e.target.value) as ItemCategory)
                    }
                    className="h-7 rounded-[2px] border border-[#292932] bg-[#1B1B21] px-2 font-mono text-xs text-[#ECECEF]"
                  >
                    <option value={0}>0</option>
                    <option value={1}>I</option>
                    <option value={2}>II</option>
                    <option value={3}>III</option>
                    <option value={4}>IV</option>
                  </select>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                  Espaços (Peso)
                </label>
                <Input
                  type="text"
                  inputMode="decimal"
                  value={spaces}
                  onChange={(e) => setSpaces(e.target.value)}
                  placeholder="0, 0.5, 1..."
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                  Quantidade
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                  Usos / Cargas Atual
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={currentUses}
                  onChange={(e) => setCurrentUses(e.target.value)}
                  placeholder="Opcional"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                  Usos / Cargas Máx.
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={maxUses}
                  onChange={(e) => setMaxUses(e.target.value)}
                  placeholder="Opcional"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 font-mono text-[11px] text-[#ECECEF]">
              <input
                type="checkbox"
                checked={equipped}
                onChange={(e) => setEquipped(e.target.checked)}
                className="rounded-[2px]"
              />
              Equipado / Vestido (ativa Defesa, Carga e Bônus na Ficha)
            </label>

            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                Anotações do Mestre / Origem do Item
              </label>
              <Input
                value={masterNotes}
                onChange={(e) => setMasterNotes(e.target.value)}
                placeholder="Ex.: Encontrado na Mansão Endiabrada · Regra especial do mestre"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                Descrição Completa
              </label>
              <Textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* ================= ABA 2: ATRIBUTOS DO ITEM ================= */}
        {activeTab === "atributos" && (
          <div className="space-y-4">
            {kind === "arma" && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Proficiência
                    </label>
                    <select
                      value={weaponCategory}
                      onChange={(e) =>
                        setWeaponCategory(
                          e.target.value as "Simples" | "Tática" | "Pesada"
                        )
                      }
                      className={fieldCls}
                    >
                      <option value="Simples">Simples</option>
                      <option value="Tática">Tática</option>
                      <option value="Pesada">Pesada</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Empunhadura
                    </label>
                    <select
                      value={weaponGrip}
                      onChange={(e) => setWeaponGrip(e.target.value)}
                      className={fieldCls}
                    >
                      <option value="Leve">Leve</option>
                      <option value="Uma mão">Uma mão</option>
                      <option value="Duas mãos">Duas mãos</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Tipo de Arma
                    </label>
                    <select
                      value={weaponSubtype}
                      onChange={(e) =>
                        setWeaponSubtype(
                          e.target.value as
                          | "Corpo a corpo"
                          | "Disparo"
                          | "Fogo"
                          | "Arremesso"
                        )
                      }
                      className={fieldCls}
                    >
                      <option value="Corpo a corpo">Corpo a corpo</option>
                      <option value="Disparo">Disparo</option>
                      <option value="Fogo">Fogo</option>
                      <option value="Arremesso">Arremesso</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Alcance
                    </label>
                    <select
                      value={weaponRange}
                      onChange={(e) =>
                        setWeaponRange(
                          e.target.value as NonNullable<
                            InventoryItem["weaponRange"]
                          >
                        )
                      }
                      className={fieldCls}
                    >
                      <option value="Corpo a Corpo">Corpo a corpo</option>
                      <option value="Curto">Curto</option>
                      <option value="Médio">Médio</option>
                      <option value="Longo">Longo</option>
                      <option value="Extremo">Extremo</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Perícia Padrão
                    </label>
                    <select
                      value={attackSkill}
                      onChange={(e) =>
                        setAttackSkill(e.target.value as SkillKey)
                      }
                      className={fieldCls}
                    >
                      {SKILLS_LIST.map((sk) => (
                        <option key={sk.key} value={sk.key}>
                          {sk.name} ({sk.defaultAttribute})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Atributo Padrão
                    </label>
                    <select
                      value={attackAttr}
                      onChange={(e) => setAttackAttr(e.target.value)}
                      className={fieldCls}
                    >
                      <option value="">Padrão da perícia</option>
                      {ATTRIBUTES.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Bônus de Ataque
                    </label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={attackBonus}
                      onChange={(e) => setAttackBonus(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Dano
                    </label>
                    <Input
                      value={damageFormula}
                      onChange={(e) => setDamageFormula(e.target.value)}
                      placeholder="1d10+2"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Bônus Dano
                    </label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={damageBonus}
                      onChange={(e) => setDamageBonus(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Tipo Dano
                    </label>
                    <Input
                      list="vera-item-dmg-types"
                      value={damageType}
                      onChange={(e) => setDamageType(e.target.value)}
                    />
                    <datalist id="vera-item-dmg-types">
                      {DAMAGE_TYPE_SUGGESTIONS.map((d) => (
                        <option key={d} value={d} />
                      ))}
                    </datalist>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Margem
                    </label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={threatRange}
                      onChange={(e) => setThreatRange(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Crítico (x)
                    </label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={critMultiplier}
                      onChange={(e) => setCritMultiplier(e.target.value)}
                    />
                  </div>
                </div>

                {weaponSubtype === "Fogo" && (
                  <label className="flex items-center gap-2 rounded-[3px] border border-[#292932] bg-[#0D0D10] px-3 py-2 text-xs text-[#ECECEF]">
                    <input
                      type="checkbox"
                      checked={isAutomatic}
                      onChange={(e) => setIsAutomatic(e.target.checked)}
                      className="rounded-[2px]"
                    />
                    Arma Automática de fábrica (permite rajada e modificação Compensador)
                  </label>
                )}

                <div className="rounded-[3px] border border-[#292932] bg-[#0D0D10] p-3 space-y-1.5">
                  <label className="flex items-center gap-2 text-xs font-medium text-[#ECECEF]">
                    <input
                      type="checkbox"
                      checked={syncCombat}
                      onChange={(e) => setSyncCombat(e.target.checked)}
                      className="rounded-[2px]"
                    />
                    <Swords className="h-3.5 w-3.5 text-[#9A9AA6]" strokeWidth={1.5} />
                    Sincronizar com a aba Combate ao salvar
                  </label>
                  <p className="text-[11px] text-[#6E6E7A]">
                    Atualiza automaticamente o ataque vinculado (ou cria se não
                    existir), somando modificações como Certeira, Cruel,
                    Perigosa e Calibre Grosso sem duplicar entradas.
                  </p>
                </div>
              </>
            )}

            {kind === "protecao" && (
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Classificação
                    </label>
                    <select
                      value={protectionClass}
                      onChange={(e) =>
                        setProtectionClass(
                          e.target.value as "Leve" | "Pesada" | "Escudo"
                        )
                      }
                      className={fieldCls}
                    >
                      <option value="Leve">Proteção Leve</option>
                      <option value="Pesada">Proteção Pesada</option>
                      <option value="Escudo">Escudo</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Bônus de Defesa
                    </label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={defenseBonus}
                      onChange={(e) => setDefenseBonus(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      RD (Resistência a Dano)
                    </label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={rdBonus}
                      onChange={(e) => setRdBonus(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                    Penalidade / Observação de Proficiência ou Movimento
                  </label>
                  <Input
                    value={protectionPenalty}
                    onChange={(e) => setProtectionPenalty(e.target.value)}
                    placeholder="Ex.: -2 em testes de Agilidade sem proficiência; -3m deslocamento"
                  />
                </div>
              </div>
            )}

            {(kind === "vestimenta" || kind === "utensilio") && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Perícia Aprimorada ({kind === "vestimenta" ? "Vestimenta" : "Utensílio"})
                    </label>
                    <select
                      value={accessorySkill}
                      onChange={(e) => setAccessorySkill(e.target.value)}
                      className={fieldCls}
                    >
                      <option value="">Nenhuma</option>
                      {SKILLS_LIST.map((sk) => (
                        <option key={sk.key} value={sk.key}>
                          {sk.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Bônus (+2 padrão / +5 aprim.)
                    </label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={accessorySkillBonus}
                      onChange={(e) => setAccessorySkillBonus(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-[#292932] pt-3">
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Função Adicional (2ª Perícia, opcional)
                    </label>
                    <select
                      value={accessoryExtraSkill}
                      onChange={(e) => setAccessoryExtraSkill(e.target.value)}
                      className={fieldCls}
                    >
                      <option value="">Nenhuma</option>
                      {SKILLS_LIST.map((sk) => (
                        <option key={sk.key} value={sk.key}>
                          {sk.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Bônus 2ª Perícia
                    </label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={accessoryExtraSkillBonus}
                      onChange={(e) =>
                        setAccessoryExtraSkillBonus(e.target.value)
                      }
                    />
                  </div>
                </div>

                <p className="text-[11px] text-[#6E6E7A]">
                  Enquanto o item estiver marcado como <strong>Equipado</strong>,
                  esses bônus entram automaticamente nos testes de perícia da
                  ficha.
                </p>
              </div>
            )}

            {kind === "amaldicoado" && (
              <div className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Elemento Paranormal
                    </label>
                    <select
                      value={element}
                      onChange={(e) => setElement(e.target.value)}
                      className={fieldCls}
                    >
                      <option value="">Variável / Sem elemento</option>
                      {CANONICAL_ELEMENTS.map((el) => (
                        <option key={el} value={el}>
                          {el}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Custo / Condição de Uso
                    </label>
                    <Input
                      value={paranormalCostNote}
                      onChange={(e) => setParanormalCostNote(e.target.value)}
                      placeholder="Ex.: 2 PE, ação padrão, 1x por cena..."
                    />
                  </div>
                </div>
                <div className="flex items-start gap-2 rounded-[3px] border border-amber-500/30 bg-[#0D0D10] p-3 text-[11px] text-[#9A9AA6]">
                  <AlertTriangle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400"
                    strokeWidth={1.5}
                  />
                  <span>
                    <strong className="text-[#ECECEF]">
                      Preço da Maldição (OPRPG):
                    </strong>{" "}
                    ao falhar em um teste de perícia ligado ao atributo do
                    elemento do item amaldiçoado, o portador perde{" "}
                    <strong>2 pontos de Sanidade</strong> (Sangue: FOR/VIG ·
                    Morte: AGI/VIG · Conhecimento: INT/PRE · Energia: AGI/PRE).
                  </span>
                </div>
              </div>
            )}

            {(kind === "operacional" ||
              kind === "municao" ||
              kind === "explosivo" ||
              kind === "medicamento") && (
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Bônus Carga (+)
                    </label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={carryBonus}
                      onChange={(e) => setCarryBonus(e.target.value)}
                      placeholder="Ex.: 2 (Mochila)"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Bônus Defesa
                    </label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={defenseBonus}
                      onChange={(e) => setDefenseBonus(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                      Bônus RD
                    </label>
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={rdBonus}
                      onChange={(e) => setRdBonus(e.target.value)}
                    />
                  </div>
                </div>
              )}
          </div>
        )}

        {/* ================= ABA 3: MODIFICAÇÕES & MALDIÇÕES ================= */}
        {activeTab === "mods" && (
          <div className="space-y-3.5">
            {draftModContext && draftItemForMods && (() => {
              const preview = computeModifiedItemPreview(draftItemForMods);
              return (
                <div className="rounded-[3px] border border-[#292932] bg-[#0D0D10] px-3 py-2.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#ECECEF]">
                      Modificações para {draftModContext.label}
                    </span>
                    <span className="font-mono text-[10px] text-[#9A9AA6]">
                      Cat. {ROMAN_CAT[category]} →{" "}
                      <strong className="text-amber-300">
                        Cat. {ROMAN_CAT[previewFinalCategory]}
                      </strong>{" "}
                      · {compatibleMods.length} mod(s) compatíveis
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 border-t border-[#292932] pt-1.5 font-mono text-[11px] text-[#D4D4D8] tabular-nums">
                    <span className="text-[10px] uppercase text-[#838390]">
                      Prévia:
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
                        Crít{" "}
                        <strong className="text-amber-300">
                          {preview.threatRange}/×{preview.critMultiplier ?? 2}
                        </strong>
                      </span>
                    )}
                    {preview.finalDefense !== undefined && (
                      <span>
                        Def{" "}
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
                      <strong className="text-[#F4F4F5]">
                        {preview.finalSpaces}
                      </strong>
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* Aplicadas atualmente */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                  Aplicadas neste item ({modifications.length + curses.length})
                </span>
                {knownModEffects.labels.length > 0 && (
                  <span className="font-mono text-[10px] text-emerald-400">
                    {knownModEffects.labels.join(" · ")}
                  </span>
                )}
              </div>

              {modifications.length === 0 && curses.length === 0 ? (
                <p className="rounded-[3px] border border-dashed border-[#292932] p-3 text-center text-xs text-[#6E6E7A]">
                  Nenhuma modificação ou maldição aplicada.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {modifications.map((m) => {
                    const isLegacyIncompatible = legacyIncompatibleModIds.has(m.id);
                    return (
                      <div
                        key={m.id}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-[2px] border bg-[#0D0D10] px-2.5 py-1.5 text-xs",
                          isLegacyIncompatible
                            ? "border-amber-500/40"
                            : "border-[#292932]"
                        )}
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-[#ECECEF]">
                            {m.name}
                          </span>
                          <span className="ml-2 font-mono text-[10px] text-[#9A9AA6]">
                            (+{m.categoryIncrease ?? 1} Cat.)
                          </span>
                          {isLegacyIncompatible && (
                            <span className="ml-2 rounded-[2px] border border-amber-500/40 bg-amber-500/10 px-1 py-0.5 font-mono text-[9px] uppercase text-amber-300">
                              Incompatível
                            </span>
                          )}
                          <p className="truncate text-[11px] text-[#6E6E7A]">
                            {m.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setModifications((prev) =>
                              prev.filter((x) => x.id !== m.id)
                            )
                          }
                          className="rounded-[2px] p-1 text-[#6E6E7A] hover:text-red-400"
                          title="Remover modificação"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                  {curses.map((c) => {
                    const isLegacyIncompatible = legacyIncompatibleCurseIds.has(c.id);
                    return (
                      <div
                        key={c.id}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-[2px] border bg-[#0D0D10] px-2.5 py-1.5 text-xs",
                          isLegacyIncompatible
                            ? "border-amber-500/40"
                            : "border-[#292932]"
                        )}
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-[#ECECEF]">
                            {c.name}
                          </span>
                          <span className="ml-2 font-mono text-[10px] text-amber-300">
                            {c.element}
                          </span>
                          {isLegacyIncompatible && (
                            <span className="ml-2 rounded-[2px] border border-amber-500/40 bg-amber-500/10 px-1 py-0.5 font-mono text-[9px] uppercase text-amber-300">
                              Incompatível
                            </span>
                          )}
                          <p className="truncate text-[11px] text-[#6E6E7A]">
                            {c.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setCurses((prev) => prev.filter((x) => x.id !== c.id))
                          }
                          className="rounded-[2px] p-1 text-[#6E6E7A] hover:text-red-400"
                          title="Remover maldição"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Seletor do Compêndio ou Customizada */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#292932] pt-3">
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: "mods", label: `Modificações (${compatibleMods.length})` },
                    { id: "curses", label: `Maldições (${compatibleCurses.length})` },
                    { id: "custom", label: "+ Customizada" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setModCatalogMode(m.id)}
                    className={cn(
                      "rounded-[2px] border px-2.5 py-1 text-[11px] font-medium transition-colors",
                      modCatalogMode === m.id
                        ? "border-[#ECECEF] bg-[#1B1B21] text-[#ECECEF]"
                        : "border-[#292932] bg-[#141418] text-[#9A9AA6] hover:text-[#ECECEF]"
                    )}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {modCatalogMode !== "custom" && (
                <div className="relative w-full sm:w-52">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E7A]" />
                  <Input
                    value={modSearch}
                    onChange={(e) => setModSearch(e.target.value)}
                    placeholder="Buscar..."
                    className="h-8 pl-8 text-xs"
                  />
                </div>
              )}
            </div>

            {modCatalogMode === "mods" && (
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {compatibleMods.length === 0 ? (
                  <p className="rounded-[3px] border border-dashed border-[#292932] p-4 text-center text-xs text-[#6E6E7A]">
                    Este tipo de item não possui modificações aplicáveis.
                  </p>
                ) : filteredMods.length === 0 ? (
                  <p className="rounded-[3px] border border-dashed border-[#292932] p-4 text-center text-xs text-[#6E6E7A]">
                    Nenhuma modificação compatível encontrada para &ldquo;{modSearch}&rdquo;.
                  </p>
                ) : (
                  filteredMods.map((entry) => {
                    const { mod, appliedCount, canApply, blockedReason, maxApplications } = entry;
                    const fullyApplied = appliedCount >= maxApplications;
                    return (
                      <div
                        key={mod.id}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-[2px] border px-2.5 py-1.5 text-xs",
                          !canApply && appliedCount === 0
                            ? "border-[#22222A] bg-[#101014] opacity-65"
                            : "border-[#292932] bg-[#141418]"
                        )}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-semibold text-[#ECECEF]">
                              {mod.name}
                            </span>
                            <span className="font-mono text-[10px] text-[#6E6E7A]">
                              {mod.appliesTo}
                            </span>
                            {appliedCount > 0 && maxApplications > 1 && (
                              <span className="font-mono text-[10px] text-emerald-400">
                                ({appliedCount}/{maxApplications})
                              </span>
                            )}
                          </div>
                          <p className="line-clamp-1 text-[11px] text-[#9A9AA6]">
                            {mod.description}
                          </p>
                          {blockedReason && (
                            <p className="font-mono text-[10px] text-amber-300/90 mt-0.5">
                              {blockedReason}
                            </p>
                          )}
                        </div>
                        <Button
                          type="button"
                          size="xs"
                          variant={fullyApplied ? "outline" : "secondary"}
                          disabled={!canApply}
                          title={blockedReason}
                          onClick={() =>
                            setModifications((prev) => [
                              ...prev,
                              buildAppliedModificationEntry(mod, prev),
                            ])
                          }
                        >
                          {fullyApplied
                            ? "Aplicada"
                            : appliedCount > 0
                            ? "+ 2ª Função"
                            : !canApply
                            ? "Bloqueada"
                            : "Adicionar"}
                        </Button>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {modCatalogMode === "curses" && (
              <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                {compatibleCurses.length === 0 ? (
                  <p className="rounded-[3px] border border-dashed border-[#292932] p-4 text-center text-xs text-[#6E6E7A]">
                    Este tipo de item não possui maldições aplicáveis.
                  </p>
                ) : filteredCurses.length === 0 ? (
                  <p className="rounded-[3px] border border-dashed border-[#292932] p-4 text-center text-xs text-[#6E6E7A]">
                    Nenhuma maldição compatível encontrada para &ldquo;{modSearch}&rdquo;.
                  </p>
                ) : (
                  filteredCurses.map((entry) => {
                    const { curse, applied, canApply, blockedReason } = entry;
                    return (
                      <div
                        key={curse.id}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-[2px] border px-2.5 py-1.5 text-xs",
                          !canApply && !applied
                            ? "border-[#22222A] bg-[#101014] opacity-65"
                            : "border-[#292932] bg-[#141418]"
                        )}
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-[#ECECEF]">
                            {curse.name}
                          </span>
                          <span className="ml-2 font-mono text-[10px] text-amber-300">
                            {curse.element}
                          </span>
                          <p className="line-clamp-1 text-[11px] text-[#9A9AA6]">
                            {curse.description}
                          </p>
                          {blockedReason && (
                            <p className="font-mono text-[10px] text-red-300/90 mt-0.5">
                              {blockedReason}
                            </p>
                          )}
                        </div>
                        <Button
                          type="button"
                          size="xs"
                          variant={applied ? "outline" : "secondary"}
                          disabled={!canApply}
                          title={blockedReason}
                          onClick={() =>
                            setCurses((prev) => [
                              ...prev,
                              {
                                id: curse.id,
                                name: curse.name,
                                element: curse.element,
                                description: curse.description,
                              },
                            ])
                          }
                        >
                          {applied ? "Aplicada" : !canApply ? "Opressor" : "Adicionar"}
                        </Button>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {modCatalogMode === "custom" && (
              <div className="space-y-3 rounded-[3px] border border-[#292932] bg-[#0D0D10] p-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <Input
                    value={customEntryName}
                    onChange={(e) => setCustomEntryName(e.target.value)}
                    placeholder="Nome (ex.: Lâmina do Mestre)"
                  />
                  <select
                    value={customEntryKind}
                    onChange={(e) =>
                      setCustomEntryKind(e.target.value as "mod" | "curse")
                    }
                    className={fieldCls}
                  >
                    <option value="mod">Modificação Customizada</option>
                    <option value="curse">Maldição Customizada</option>
                  </select>
                  <div className="flex gap-2">
                    {customEntryKind === "curse" && (
                      <select
                        value={customEntryElement}
                        onChange={(e) =>
                          setCustomEntryElement(
                            e.target.value as ParanormalElement
                          )
                        }
                        className={fieldCls}
                      >
                        {CANONICAL_ELEMENTS.map((el) => (
                          <option key={el} value={el}>
                            {el}
                          </option>
                        ))}
                      </select>
                    )}
                    <Input
                      type="text"
                      inputMode="numeric"
                      value={customEntryCatInc}
                      onChange={(e) => setCustomEntryCatInc(e.target.value)}
                      placeholder="+Cat"
                      className="w-20"
                    />
                  </div>
                </div>
                <Input
                  value={customEntryDesc}
                  onChange={(e) => setCustomEntryDesc(e.target.value)}
                  placeholder="Descrição / efeito mecânico..."
                />
                <Button
                  type="button"
                  size="xs"
                  variant="secondary"
                  onClick={handleAddCustomModOrCurse}
                  disabled={!customEntryName.trim()}
                >
                  <Sparkles className="h-3.5 w-3.5" /> Aplicar Customizada
                </Button>
              </div>
            )}
          </div>
        )}

        {/* ================= ABA 4: BÔNUS NA FICHA ================= */}
        {activeTab === "bonus" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-[#9A9AA6]">
                Modificadores aplicados automaticamente enquanto este item
                estiver <strong>Equipado / Vestido</strong>.
              </p>
              <Button
                type="button"
                size="xs"
                variant="secondary"
                onClick={handleAddBonusRow}
              >
                <Plus className="h-3.5 w-3.5" /> Adicionar Bônus
              </Button>
            </div>

            {sheetBonuses.length === 0 ? (
              <div className="rounded-[3px] border border-dashed border-[#292932] p-6 text-center text-xs text-[#6E6E7A]">
                Nenhum bônus mecânico configurado. Clique em &ldquo;Adicionar
                Bônus&rdquo; para criar modificadores de perícia, Defesa, Carga,
                PV/PE/SAN, DT ou RD.
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {sheetBonuses.map((row) => (
                  <div
                    key={row.id}
                    className="rounded-[3px] border border-[#292932] bg-[#0D0D10] p-2.5 space-y-2"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <select
                        value={row.target}
                        onChange={(e) =>
                          updateBonusRow(row.id, {
                            target: e.target.value as ItemSheetBonusTarget,
                          })
                        }
                        className={cn(fieldCls, "sm:col-span-5")}
                      >
                        {BONUS_TARGET_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      {row.target === "skill" && (
                        <select
                          value={row.skillKey ?? "fortitude"}
                          onChange={(e) =>
                            updateBonusRow(row.id, {
                              skillKey: e.target.value as SkillKey,
                            })
                          }
                          className={cn(fieldCls, "sm:col-span-4")}
                        >
                          {SKILLS_LIST.map((sk) => (
                            <option key={sk.key} value={sk.key}>
                              {sk.name}
                            </option>
                          ))}
                        </select>
                      )}

                      {row.target === "rd" && (
                        <Input
                          list="vera-item-dmg-types"
                          value={row.damageType ?? ""}
                          onChange={(e) =>
                            updateBonusRow(row.id, {
                              damageType: e.target.value,
                            })
                          }
                          placeholder="Balístico, Corte, Sangue..."
                          className="sm:col-span-4"
                        />
                      )}

                      <Input
                        type="text"
                        inputMode="numeric"
                        value={String(row.value)}
                        onChange={(e) => {
                          const raw = e.target.value.trim();
                          if (raw === "" || raw === "-") {
                            updateBonusRow(row.id, { value: 0 });
                            return;
                          }
                          const parsed = Number.parseInt(raw, 10);
                          if (Number.isFinite(parsed)) {
                            updateBonusRow(row.id, { value: parsed });
                          }
                        }}
                        placeholder="+2"
                        className={cn(
                          row.target === "skill" || row.target === "rd"
                            ? "sm:col-span-2"
                            : "sm:col-span-6"
                        )}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setSheetBonuses((prev) =>
                            prev.filter((x) => x.id !== row.id)
                          )
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] text-[#6E6E7A] hover:text-red-400 sm:col-span-1"
                        title="Remover bônus"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <Input
                      value={row.note ?? ""}
                      onChange={(e) =>
                        updateBonusRow(row.id, { note: e.target.value })
                      }
                      placeholder="Nota curta opcional (ex.: apenas contra criaturas de Sangue)"
                      className="h-8 text-xs"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 border-t border-[#292932] pt-3">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" size="sm">
            Salvar Alterações
          </Button>
        </div>
      </form>
    </Modal>
  );
}
