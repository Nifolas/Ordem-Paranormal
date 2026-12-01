"use client";

import React, { useMemo, useState } from "react";
import {
  Backpack,
  Check,
  Crosshair,
  Dices,
  Flame,
  Layers,
  Minus,
  Pill,
  Plus,
  Search,
  Shield,
  Sparkles,
  Swords,
  Tag,
  Weight,
} from "lucide-react";
import type {
  Agent,
  AgentAttack,
  ContentSource,
  InventoryItem,
  ItemCategory,
  ItemCategoryType,
  ParanormalElement,
} from "@/types/ordem";
import {
  BASE_ITEMS,
  ITEM_CATEGORY_BY_KEY,
  ITEM_CATEGORY_META,
} from "@/data/equipment";
import { COMMUNITY_ITEMS } from "@/data/supplements";
import { normalizeItemCategoryType } from "@/lib/ordem-rules";
import {
  COMMUNITY_SOURCES,
  OFFICIAL_SOURCES,
  SOURCE_LABELS,
  filterByEnabledSources,
} from "@/lib/sources";
import {
  SourceBadge,
  SourceToggleGroup,
  setCommunityList,
  toggleSourceList,
} from "@/components/SourceToggles";
import { ElementSymbol } from "@/components/ui/ElementSymbol";
import { cn, ELEMENT_STYLES, generateId } from "@/lib/utils";
import { ITEM_CATEGORY_VISUALS, getItemVisualIcon } from "@/lib/ui-icons";
import { TermTooltip } from "@/components/ui/TermTooltip";
import { useAppStore } from "@/store/useAppStore";
import {
  Badge,
  Button,
  Input,
  Modal,
  Select,
  Textarea,
} from "@/components/ui/primitives";

type CatalogTab = "todos" | ItemCategoryType | "custom";

const ROMAN_CAT: Record<ItemCategory, string> = {
  0: "0",
  1: "I",
  2: "II",
  3: "III",
  4: "IV",
};

const ELEMENTS: ParanormalElement[] = [
  "Sangue",
  "Morte",
  "Conhecimento",
  "Energia",
  "Medo",
  "Variável",
];

const ELEMENT_GLOW: Record<ParanormalElement, string> = {
  Sangue:
    "radial-gradient(circle at 14% 50%, rgba(220, 38, 38, 0.22), transparent 62%)",
  Morte:
    "radial-gradient(circle at 14% 50%, rgba(161, 161, 170, 0.20), transparent 62%)",
  Conhecimento:
    "radial-gradient(circle at 14% 50%, rgba(234, 179, 8, 0.22), transparent 62%)",
  Energia:
    "radial-gradient(circle at 14% 50%, rgba(147, 51, 234, 0.22), transparent 62%)",
  Medo:
    "radial-gradient(circle at 14% 50%, rgba(226, 232, 240, 0.18), transparent 62%)",
  Variável:
    "radial-gradient(circle at 14% 50%, rgba(6, 182, 212, 0.20), transparent 62%)",
  Realidade:
    "radial-gradient(circle at 14% 50%, rgba(16, 185, 129, 0.18), transparent 62%)",
};

const CATEGORY_GLOW: Record<ItemCategoryType, string> = {
  arma: "radial-gradient(circle at 14% 50%, rgba(244, 63, 94, 0.18), transparent 62%)",
  protecao: "radial-gradient(circle at 14% 50%, rgba(56, 189, 248, 0.18), transparent 62%)",
  municao: "radial-gradient(circle at 14% 50%, rgba(245, 158, 11, 0.18), transparent 62%)",
  acessorio: "radial-gradient(circle at 14% 50%, rgba(16, 185, 129, 0.18), transparent 62%)",
  explosivo: "radial-gradient(circle at 14% 50%, rgba(249, 115, 22, 0.20), transparent 62%)",
  operacional: "radial-gradient(circle at 14% 50%, rgba(148, 163, 184, 0.16), transparent 62%)",
  medicamento: "radial-gradient(circle at 14% 50%, rgba(20, 184, 166, 0.18), transparent 62%)",
  paranormal: "radial-gradient(circle at 14% 50%, rgba(168, 85, 247, 0.20), transparent 62%)",
  amaldicoado: "radial-gradient(circle at 14% 50%, rgba(239, 68, 68, 0.20), transparent 62%)",
};

/**
 * Destaca trechos mecânicos relevantes (custos de PE, DTs, rolagens XdY, Par/Ímpar, PV/SAN/RD).
 */
function renderHighlightedMechanics(text: string): React.ReactNode {
  const tokenRegex =
    /(\b\d+d\d+(?:[+-]\d+)?\b|\bDT\s*\d+\b|\b[+-]?\d+\s*(?:PE|PV|SAN|PD|RD)\b|\b(?:Par|Ímpar)\b)/g;
  const parts = text.split(tokenRegex);
  return parts.map((part, idx) => {
    if (!part) return null;
    if (/^\d+d\d+/.test(part)) {
      return (
        <span
          key={idx}
          className="rounded bg-indigo-500/15 px-1 py-0.5 font-mono text-xs font-semibold text-indigo-300"
        >
          {part}
        </span>
      );
    }
    if (/^DT\s*\d+/.test(part)) {
      return (
        <span
          key={idx}
          className="rounded bg-amber-500/15 px-1 py-0.5 font-mono text-xs font-semibold text-amber-300"
        >
          {part}
        </span>
      );
    }
    if (/^[+-]?\d+\s*(?:PE|PV|SAN|PD|RD)$/.test(part)) {
      return (
        <span
          key={idx}
          className="rounded bg-emerald-500/15 px-1 py-0.5 font-mono text-xs font-semibold text-emerald-300"
        >
          {part}
        </span>
      );
    }
    if (part === "Par" || part === "Ímpar") {
      return (
        <span
          key={idx}
          className="rounded bg-purple-500/15 px-1 py-0.5 font-semibold text-purple-300"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function InventoryCatalogModal({
  open,
  onClose,
  agent,
  onUpdate,
  initialTab = "todos",
}: {
  open: boolean;
  onClose: () => void;
  agent: Agent;
  onUpdate: (updater: (prev: Agent) => Agent) => void;
  initialTab?: CatalogTab;
}) {
  const { homebrew } = useAppStore();

  const [activeTab, setActiveTab] = useState<CatalogTab>(initialTab);
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"todos" | ContentSource>(
    "todos"
  );
  const [showSourcesPanel, setShowSourcesPanel] = useState(false);
  const [weaponProfFilter, setWeaponProfFilter] = useState<
    "Todas" | "Simples" | "Tática" | "Pesada"
  >("Todas");
  const [elementFilter, setElementFilter] = useState<
    "Todos" | ParanormalElement
  >("Todos");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [addQuantity, setAddQuantity] = useState<number>(1);
  const [alsoAddAttack, setAlsoAddAttack] = useState<boolean>(true);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [fateCubeRoll, setFateCubeRoll] = useState<{
    side: number;
    d20: number;
  } | null>(null);

  // Custom item form state
  const [customItem, setCustomItem] = useState<Omit<InventoryItem, "id">>({
    name: "",
    type: "operacional",
    category: 0,
    spaces: 1,
    quantity: 1,
    equipped: false,
    description: "",
    defenseBonus: 0,
    rdBonus: 0,
    isShield: false,
    carryBonus: 0,
    element: undefined,
    modifications: [],
    curses: [],
    source: "homebrew",
  });

  const allLibraryItems = useMemo(
    () => [
      ...homebrew.weapons,
      ...homebrew.items,
      ...filterByEnabledSources(COMMUNITY_ITEMS, agent.enabledSources),
      ...BASE_ITEMS,
    ],
    [homebrew.weapons, homebrew.items, agent.enabledSources]
  );

  const categoryCounts = useMemo(() => {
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
    for (const item of allLibraryItems) {
      counts[normalizeItemCategoryType(item)]++;
    }
    return counts;
  }, [allLibraryItems]);

  const filteredItems = useMemo(() => {
    if (activeTab === "custom") return [];
    const q = search.trim().toLowerCase();
    return allLibraryItems.filter((item) => {
      const catKey = normalizeItemCategoryType(item);
      if (activeTab !== "todos" && catKey !== activeTab) return false;
      if (
        sourceFilter !== "todos" &&
        (item.source ?? "livro_basico") !== sourceFilter
      ) {
        return false;
      }
      if (
        activeTab === "arma" &&
        weaponProfFilter !== "Todas" &&
        item.weaponCategory !== weaponProfFilter
      ) {
        return false;
      }
      if (
        activeTab === "amaldicoado" &&
        elementFilter !== "Todos" &&
        item.element !== elementFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        ITEM_CATEGORY_BY_KEY[catKey].label.toLowerCase().includes(q) ||
        (item.element?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [
    allLibraryItems,
    activeTab,
    search,
    sourceFilter,
    weaponProfFilter,
    elementFilter,
  ]);

  const selectedItem = useMemo(() => {
    if (filteredItems.length === 0) return null;
    return (
      filteredItems.find((it) => it.id === selectedId) ?? filteredItems[0]
    );
  }, [filteredItems, selectedId]);

  const handleAddSelected = () => {
    if (!selectedItem) return;
    const catKey = normalizeItemCategoryType(selectedItem);
    const created: InventoryItem = {
      ...selectedItem,
      id: generateId("inv"),
      type: catKey,
      quantity: Math.max(1, addQuantity),
      equipped: false,
      modifications: [],
      curses: [],
    };

    const attackToAdd: AgentAttack | null =
      catKey === "arma" && alsoAddAttack && selectedItem.damageFormula
        ? {
            id: generateId("atk"),
            name: selectedItem.name,
            skill: selectedItem.skill ?? "luta",
            attackBonus: 0,
            damageFormula: selectedItem.damageFormula,
            extraDamageFormula: "",
            extraDamageMultipliesOnCrit: false,
            damageType: selectedItem.damageType ?? "Corte",
            threatRange: selectedItem.threatRange ?? 20,
            critMultiplier: selectedItem.critMultiplier ?? 2,
            range: selectedItem.weaponRange ?? "Corpo a Corpo",
            notes: selectedItem.weaponGrip ?? "",
          }
        : null;

    onUpdate((prev) => ({
      ...prev,
      inventory: [created, ...prev.inventory],
      attacks: attackToAdd ? [attackToAdd, ...prev.attacks] : prev.attacks,
    }));

    setJustAddedId(selectedItem.id);
    window.setTimeout(() => setJustAddedId(null), 1600);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customItem.name.trim()) return;
    const created: InventoryItem = {
      ...customItem,
      id: generateId("inv"),
      name: customItem.name.trim(),
      quantity: Math.max(1, customItem.quantity || 1),
    };
    onUpdate((prev) => ({
      ...prev,
      inventory: [created, ...prev.inventory],
    }));
    setCustomItem({
      name: "",
      type: "operacional",
      category: 0,
      spaces: 1,
      quantity: 1,
      equipped: false,
      description: "",
      defenseBonus: 0,
      rdBonus: 0,
      isShield: false,
      carryBonus: 0,
      element: undefined,
      modifications: [],
      curses: [],
      source: "homebrew",
    });
    onClose();
  };

  const selectedCatKey = selectedItem
    ? normalizeItemCategoryType(selectedItem)
    : null;
  const selectedElemStyle = selectedItem?.element
    ? ELEMENT_STYLES[selectedItem.element]
    : null;
  const selectedCatVis = selectedCatKey
    ? ITEM_CATEGORY_VISUALS[selectedCatKey]
    : null;
  const SelectedItemIcon = selectedItem ? getItemVisualIcon(selectedItem) : Backpack;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Catálogo de Equipamentos & Itens"
      description="Navegue pelas categorias oficiais e suplementos, inspecione estatísticas e adicione à mochila."
      maxWidth="max-w-5xl w-[95vw]"
      heightClass="h-[88vh]"
      noPadding
    >
      <div className="flex flex-col h-full min-h-0 bg-[#141824] overflow-x-hidden">
        {/* Top Filters & Category Pills */}
        <div className="shrink-0 border-b border-slate-700/60 bg-[#141824] px-5 py-3.5 space-y-3">
          {/* Category Pills Strip */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setActiveTab("todos");
                setSelectedId(null);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                activeTab === "todos"
                  ? "border-indigo-400 bg-indigo-500/20 text-white shadow-sm"
                  : "border-slate-700/70 bg-[#1B2030] text-slate-300 hover:border-slate-500 hover:text-white"
              )}
            >
              <Layers className="h-3.5 w-3.5 text-indigo-300" />
              <span>Todos</span>
              <span className="font-mono text-[10px] opacity-75">
                {allLibraryItems.length}
              </span>
            </button>

            {ITEM_CATEGORY_META.map((cat) => {
              const active = activeTab === cat.key;
              const vis = ITEM_CATEGORY_VISUALS[cat.key];
              const CatIcon = vis.icon;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(cat.key);
                    setSelectedId(null);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "border-indigo-400 bg-indigo-500/20 text-white shadow-sm"
                      : "border-slate-700/70 bg-[#1B2030] text-slate-300 hover:border-slate-500 hover:text-white"
                  )}
                >
                  <CatIcon className="h-3.5 w-3.5 opacity-90" />
                  <span>{cat.shortLabel}</span>
                  <span className="font-mono text-[10px] opacity-70">
                    {categoryCounts[cat.key]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search + Book Dropdown + Fontes + Criar Custom */}
          <div className="flex flex-wrap items-center gap-2">
            {activeTab !== "custom" ? (
              <>
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar item por nome, efeito ou elemento..."
                    className="h-9 pl-9 text-xs rounded-xl"
                  />
                </div>

                <Select
                  value={sourceFilter}
                  onChange={(e) =>
                    setSourceFilter(e.target.value as "todos" | ContentSource)
                  }
                  className="h-9 w-auto text-xs rounded-xl"
                >
                  <option value="todos">Todos os Livros</option>
                  {OFFICIAL_SOURCES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {SOURCE_LABELS[s.id]}
                    </option>
                  ))}
                  {COMMUNITY_SOURCES.filter((s) =>
                    (agent.enabledSources ?? []).includes(s.id)
                  ).map((s) => (
                    <option key={s.id} value={s.id}>
                      {SOURCE_LABELS[s.id]}
                    </option>
                  ))}
                  <option value="homebrew">{SOURCE_LABELS.homebrew}</option>
                </Select>

                {activeTab === "arma" && (
                  <Select
                    value={weaponProfFilter}
                    onChange={(e) =>
                      setWeaponProfFilter(
                        e.target.value as "Todas" | "Simples" | "Tática" | "Pesada"
                      )
                    }
                    className="h-9 w-auto text-xs rounded-xl"
                  >
                    <option value="Todas">Todas Proficiências</option>
                    <option value="Simples">Simples</option>
                    <option value="Tática">Tática</option>
                    <option value="Pesada">Pesada</option>
                  </Select>
                )}

                {activeTab === "amaldicoado" && (
                  <Select
                    value={elementFilter}
                    onChange={(e) =>
                      setElementFilter(
                        e.target.value as "Todos" | ParanormalElement
                      )
                    }
                    className="h-9 w-auto text-xs rounded-xl"
                  >
                    <option value="Todos">Todos Elementos</option>
                    {ELEMENTS.map((el) => (
                      <option key={el} value={el}>
                        {el}
                      </option>
                    ))}
                  </Select>
                )}

                <button
                  type="button"
                  onClick={() => setShowSourcesPanel((v) => !v)}
                  className={cn(
                    "h-9 rounded-xl border px-3 font-mono text-[11px] transition-colors",
                    showSourcesPanel
                      ? "border-indigo-400 bg-indigo-500/20 text-white"
                      : "border-slate-700/70 bg-[#1B2030] text-slate-300 hover:border-slate-500 hover:text-white"
                  )}
                >
                  {showSourcesPanel ? "Ocultar Fontes" : "Fontes & Suplementos"}
                </button>
              </>
            ) : (
              <div className="flex-1 text-xs text-slate-400">
                Preencha os campos abaixo para registrar um item personalizado diretamente no inventário.
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                setActiveTab(activeTab === "custom" ? "todos" : "custom")
              }
              className={cn(
                "h-9 inline-flex items-center gap-1.5 rounded-xl border border-dashed px-3.5 text-xs font-semibold transition-colors shrink-0",
                activeTab === "custom"
                  ? "border-indigo-400 bg-indigo-500/20 text-white"
                  : "border-slate-600 bg-[#1B2030] text-indigo-300 hover:border-indigo-400 hover:bg-indigo-500/10"
              )}
            >
              <Plus className="h-3.5 w-3.5" />
              {activeTab === "custom" ? "Voltar ao Catálogo" : "Criar Custom"}
            </button>
          </div>

          {activeTab !== "custom" && showSourcesPanel && (
            <div className="rounded-xl border border-slate-700/60 bg-[#1B2030] p-3">
              <SourceToggleGroup
                compact
                enabled={agent.enabledSources}
                onToggle={(src) =>
                  onUpdate((prev) => ({
                    ...prev,
                    enabledSources: toggleSourceList(prev.enabledSources, src),
                  }))
                }
                onSetCommunity={(on) =>
                  onUpdate((prev) => ({
                    ...prev,
                    enabledSources: setCommunityList(prev.enabledSources, on),
                  }))
                }
              />
            </div>
          )}
        </div>

        {/* Body: Custom Form OR 2-Column Master-Detail */}
        {activeTab === "custom" ? (
          <form
            onSubmit={handleCreateCustom}
            className="flex-1 overflow-y-auto overflow-x-hidden p-6 space-y-4 max-w-2xl"
          >
            <div>
              <h3 className="font-display text-base font-bold text-slate-100">
                Criar Equipamento Customizado
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Escolha uma das 9 categorias oficiais para manter o inventário organizado.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                  Nome do Item *
                </label>
                <Input
                  required
                  value={customItem.name}
                  onChange={(e) =>
                    setCustomItem({ ...customItem, name: e.target.value })
                  }
                  placeholder="Ex: Revólver Tático, Maleta de Perícia, Relíquia..."
                />
              </div>

              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                  Tipo de Item (Categoria)
                </label>
                <Select
                  value={customItem.type}
                  onChange={(e) =>
                    setCustomItem({
                      ...customItem,
                      type: e.target.value as ItemCategoryType,
                    })
                  }
                >
                  {ITEM_CATEGORY_META.map((cat) => (
                    <option key={cat.key} value={cat.key}>
                      {cat.label}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                  Categoria de Patente
                </label>
                <Select
                  value={customItem.category}
                  onChange={(e) =>
                    setCustomItem({
                      ...customItem,
                      category: Number(e.target.value) as ItemCategory,
                    })
                  }
                  className="font-mono"
                >
                  {[0, 1, 2, 3, 4].map((c) => (
                    <option key={c} value={c}>
                      Categoria {ROMAN_CAT[c as ItemCategory]}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                  Espaços
                </label>
                <Input
                  type="number"
                  min={0}
                  step={0.5}
                  value={customItem.spaces}
                  onChange={(e) =>
                    setCustomItem({
                      ...customItem,
                      spaces: Number(e.target.value) || 0,
                    })
                  }
                  className="font-mono"
                />
              </div>

              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                  Quantidade
                </label>
                <Input
                  type="number"
                  min={1}
                  value={customItem.quantity}
                  onChange={(e) =>
                    setCustomItem({
                      ...customItem,
                      quantity: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                  className="font-mono"
                />
              </div>

              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                  Bônus Defesa
                </label>
                <Input
                  type="number"
                  value={customItem.defenseBonus ?? 0}
                  onChange={(e) =>
                    setCustomItem({
                      ...customItem,
                      defenseBonus: Number(e.target.value) || 0,
                    })
                  }
                  className="font-mono"
                />
              </div>

              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                  Bônus Carga (Espaços)
                </label>
                <Input
                  type="number"
                  value={customItem.carryBonus ?? 0}
                  onChange={(e) =>
                    setCustomItem({
                      ...customItem,
                      carryBonus: Number(e.target.value) || 0,
                    })
                  }
                  className="font-mono"
                />
              </div>

              {customItem.type === "amaldicoado" && (
                <div className="sm:col-span-2">
                  <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                    Elemento Paranormal
                  </label>
                  <Select
                    value={customItem.element ?? "Sangue"}
                    onChange={(e) =>
                      setCustomItem({
                        ...customItem,
                        element: e.target.value as ParanormalElement,
                      })
                    }
                  >
                    {ELEMENTS.map((el) => (
                      <option key={el} value={el}>
                        {el}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </div>

            {customItem.type === "protecao" && (
              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(customItem.isShield)}
                  onChange={(e) =>
                    setCustomItem({ ...customItem, isShield: e.target.checked })
                  }
                />
                Tratar como Escudo (acumula bônus de Defesa com Proteção)
              </label>
            )}

            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                Descrição & Regras
              </label>
              <Textarea
                rows={4}
                value={customItem.description}
                onChange={(e) =>
                  setCustomItem({ ...customItem, description: e.target.value })
                }
                placeholder="Descreva propriedades, bônus em perícias ou efeitos paranormais..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-700/60">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" variant="primary">
                <Plus className="h-3.5 w-3.5" /> Adicionar Item Customizado
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-700/60 overflow-hidden">
            {/* Left Master List: fixed comfortable width, zero horizontal scroll */}
            <div className="w-full md:w-[340px] lg:w-[370px] shrink-0 overflow-y-auto overflow-x-hidden p-3 space-y-2 bg-[#141824]">
              {filteredItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-700/60 bg-[#1B2030] p-8 text-center text-xs text-slate-400">
                  Nenhum item encontrado com esses filtros.
                </div>
              ) : (
                filteredItems.map((item) => {
                  const catKey = normalizeItemCategoryType(item);
                  const active = selectedItem?.id === item.id;
                  const elStyle = item.element
                    ? ELEMENT_STYLES[item.element]
                    : null;
                  const catVis = ITEM_CATEGORY_VISUALS[catKey];
                  const ItemIcon = getItemVisualIcon(item);
                  const isParanormalElement =
                    Boolean(item.element) &&
                    (catKey === "amaldicoado" || catKey === "paranormal");

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(item.id);
                        setAddQuantity(1);
                        setFateCubeRoll(null);
                      }}
                      className={cn(
                        "group relative flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all overflow-hidden",
                        active
                          ? "bg-[#232A3E] border-indigo-400/70 shadow-md"
                          : "bg-[#1B2030] border-slate-700/50 hover:border-slate-500/80 hover:bg-[#202638]"
                      )}
                    >
                      {/* Glowing left accent bar when selected */}
                      {active && (
                        <span
                          className={cn(
                            "absolute inset-y-0 left-0 w-1 rounded-l-xl",
                            elStyle ? elStyle.dot : "bg-indigo-400"
                          )}
                        />
                      )}

                      {/* Left Icon Box */}
                      <div
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                          isParanormalElement && elStyle
                            ? elStyle.badge
                            : catVis.iconBoxCls
                        )}
                      >
                        {isParanormalElement && item.element ? (
                          <ElementSymbol
                            element={item.element}
                            className="h-5 w-5"
                          />
                        ) : (
                          <ItemIcon className="h-4 w-4" />
                        )}
                      </div>

                      {/* Center: 1-line truncated Title + clean bottom metadata line */}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="truncate text-sm font-semibold text-slate-100 leading-tight">
                          {item.name}
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-slate-400 leading-none">
                          <span className="truncate">
                            {ITEM_CATEGORY_BY_KEY[catKey].singular} ·{" "}
                            {item.spaces} esp.
                          </span>
                          {item.damageFormula && (
                            <span className="font-mono text-[10px] text-slate-300">
                              · {item.damageFormula}
                            </span>
                          )}
                          {item.defenseBonus ? (
                            <span className="font-mono text-[10px] text-emerald-400">
                              · +{item.defenseBonus} DEF
                            </span>
                          ) : null}
                          {item.element && (
                            <span
                              className={cn(
                                "font-mono text-[10px] font-medium",
                                elStyle?.text
                              )}
                            >
                              · {item.element}
                            </span>
                          )}
                          <SourceBadge source={item.source} />
                        </div>
                      </div>

                      {/* Right: Clean Category Pill (no ? clutter) */}
                      <span className="shrink-0 rounded-full border border-slate-700/80 bg-slate-900/60 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-300 tabular-nums">
                        Cat {ROMAN_CAT[item.category]}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Right Detail Panel */}
            <div className="flex-1 min-w-0 flex flex-col min-h-0 bg-[#141824] overflow-hidden">
              {selectedItem && selectedCatKey && selectedCatVis ? (
                <>
                  <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-5 sm:p-6 space-y-5">
                    {/* Header Banner with Soft Radial Gradient */}
                    <div
                      className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border border-slate-700/60 bg-[#1B2030] p-5"
                      style={{
                        backgroundImage: selectedItem.element
                          ? ELEMENT_GLOW[selectedItem.element]
                          : CATEGORY_GLOW[selectedCatKey],
                      }}
                    >
                      <div
                        className={cn(
                          "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border shadow-inner",
                          selectedItem.element && selectedElemStyle
                            ? selectedElemStyle.badge
                            : selectedCatVis.iconBoxCls
                        )}
                      >
                        {selectedItem.element &&
                        (selectedCatKey === "amaldicoado" ||
                          selectedCatKey === "paranormal") ? (
                          <ElementSymbol
                            element={selectedItem.element}
                            className="h-9 w-9"
                          />
                        ) : (
                          <SelectedItemIcon className="h-7 w-7" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-full border border-slate-600/70 bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-200">
                            {ITEM_CATEGORY_BY_KEY[selectedCatKey].singular}
                          </span>
                          {selectedItem.element && selectedElemStyle && (
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase",
                                selectedElemStyle.badge
                              )}
                            >
                              <span
                                className={cn(
                                  "h-1.5 w-1.5 rounded-full",
                                  selectedElemStyle.dot
                                )}
                              />
                              {selectedItem.element}
                            </span>
                          )}
                          <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-900/70 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                            {SOURCE_LABELS[selectedItem.source ?? "livro_basico"]}
                          </span>
                          {selectedItem.rarity && (
                            <Badge variant="purple" className="text-[10px]">
                              {selectedItem.rarity}
                            </Badge>
                          )}
                          {selectedItem.creatureOrigin && (
                            <Badge variant="warning" className="text-[10px]">
                              Recompensa: {selectedItem.creatureOrigin}
                            </Badge>
                          )}
                        </div>

                        <h3 className="font-display text-2xl font-bold tracking-tight text-slate-100 leading-tight">
                          {selectedItem.name}
                        </h3>
                      </div>
                    </div>

                    {/* Stat Chips Grid with Icons */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      <div className="flex items-center gap-2.5 rounded-xl border border-slate-700/50 bg-[#1B2030] px-3.5 py-2.5">
                        <Tag className="h-4 w-4 text-indigo-400 shrink-0" />
                        <div className="min-w-0">
                          <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                            <TermTooltip term="Categoria" label="Categoria" />
                          </span>
                          <span className="font-mono text-sm font-bold text-slate-100">
                            Cat {ROMAN_CAT[selectedItem.category]}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 rounded-xl border border-slate-700/50 bg-[#1B2030] px-3.5 py-2.5">
                        <Weight className="h-4 w-4 text-slate-300 shrink-0" />
                        <div className="min-w-0">
                          <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                            Espaços
                          </span>
                          <span className="font-mono text-sm font-bold text-slate-100 tabular-nums">
                            {selectedItem.spaces} esp.
                          </span>
                        </div>
                      </div>

                      {selectedItem.damageFormula && (
                        <div className="flex items-center gap-2.5 rounded-xl border border-slate-700/50 bg-[#1B2030] px-3.5 py-2.5">
                          <Swords className="h-4 w-4 text-rose-400 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                              Dano / Crítico
                            </span>
                            <span className="font-mono text-sm font-bold text-slate-100 tabular-nums">
                              {selectedItem.damageFormula} ·{" "}
                              {selectedItem.threatRange ?? 20}/×
                              {selectedItem.critMultiplier ?? 2}
                            </span>
                          </div>
                        </div>
                      )}

                      {selectedItem.damageType && (
                        <div className="flex items-center gap-2.5 rounded-xl border border-slate-700/50 bg-[#1B2030] px-3.5 py-2.5">
                          <Flame className="h-4 w-4 text-amber-400 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                              Tipo de Dano
                            </span>
                            <span className="font-mono text-sm font-bold text-slate-100 truncate block">
                              {selectedItem.damageType}
                            </span>
                          </div>
                        </div>
                      )}

                      {selectedItem.weaponRange && (
                        <div className="flex items-center gap-2.5 rounded-xl border border-slate-700/50 bg-[#1B2030] px-3.5 py-2.5">
                          <Crosshair className="h-4 w-4 text-sky-400 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                              Alcance
                            </span>
                            <span className="font-mono text-sm font-bold text-slate-100">
                              {selectedItem.weaponRange}
                            </span>
                          </div>
                        </div>
                      )}

                      {selectedItem.weaponCategory && (
                        <div className="flex items-center gap-2.5 rounded-xl border border-slate-700/50 bg-[#1B2030] px-3.5 py-2.5">
                          <Shield className="h-4 w-4 text-slate-300 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                              Proficiência
                            </span>
                            <span className="font-mono text-sm font-bold text-slate-100">
                              {selectedItem.weaponCategory}
                            </span>
                          </div>
                        </div>
                      )}

                      {selectedItem.defenseBonus ? (
                        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-3.5 py-2.5">
                          <Shield className="h-4 w-4 text-emerald-400 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                              Defesa
                            </span>
                            <span className="font-mono text-sm font-bold text-emerald-300 tabular-nums">
                              +{selectedItem.defenseBonus}
                            </span>
                          </div>
                        </div>
                      ) : null}

                      {selectedItem.rdBonus ? (
                        <div className="flex items-center gap-2.5 rounded-xl border border-slate-700/50 bg-[#1B2030] px-3.5 py-2.5">
                          <Shield className="h-4 w-4 text-sky-400 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                              RD Física
                            </span>
                            <span className="font-mono text-sm font-bold text-slate-100 tabular-nums">
                              {selectedItem.rdBonus}
                            </span>
                          </div>
                        </div>
                      ) : null}

                      {selectedItem.carryBonus ? (
                        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-3.5 py-2.5">
                          <Backpack className="h-4 w-4 text-emerald-400 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                              Bônus Carga
                            </span>
                            <span className="font-mono text-sm font-bold text-emerald-300 tabular-nums">
                              +{selectedItem.carryBonus} esp.
                            </span>
                          </div>
                        </div>
                      ) : null}

                      {selectedItem.maxUses !== undefined && (
                        <div className="flex items-center gap-2.5 rounded-xl border border-sky-500/30 bg-sky-500/5 px-3.5 py-2.5">
                          <Pill className="h-4 w-4 text-sky-400 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                              Usos
                            </span>
                            <span className="font-mono text-sm font-bold text-sky-300 tabular-nums">
                              {selectedItem.currentUses ?? selectedItem.maxUses}/
                              {selectedItem.maxUses}
                            </span>
                          </div>
                        </div>
                      )}

                      {selectedItem.riskGrade !== undefined && (
                        <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/5 px-3.5 py-2.5">
                          <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                              Grau de Risco
                            </span>
                            <span className="font-mono text-sm font-bold text-amber-300 tabular-nums">
                              G.R. {selectedItem.riskGrade}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Styled Description & Properties Card */}
                    <div className="rounded-xl border border-slate-700/50 bg-[#1B2030] p-5 space-y-2.5">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 block">
                        Descrição & Propriedades
                      </span>
                      <p className="text-[14px] leading-relaxed text-slate-200 whitespace-pre-line">
                        {renderHighlightedMechanics(selectedItem.description)}
                      </p>
                    </div>

                    {selectedItem.interactiveAction === "roll_fate_cube" && (
                      <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 p-4 space-y-2">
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
                          <Dices className="h-4 w-4" /> Rolar Cubo (1d6 + 1d20)
                        </Button>
                        {fateCubeRoll && (
                          <p
                            className="text-xs text-purple-200 font-medium"
                            aria-live="polite"
                          >
                            Lado {fateCubeRoll.side} —{" "}
                            {
                              (
                                [
                                  "Sangue",
                                  "Morte",
                                  "Conhecimento",
                                  "Energia",
                                  "Medo",
                                  "Bibliotecários",
                                ] as const
                              )[fateCubeRoll.side - 1]
                            }{" "}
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

                    {selectedCatKey === "arma" && (
                      <label className="flex items-center gap-2.5 rounded-xl border border-slate-700/50 bg-[#1B2030] px-4 py-3 text-xs text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={alsoAddAttack}
                          onChange={(e) => setAlsoAddAttack(e.target.checked)}
                          className="accent-indigo-500"
                        />
                        <Swords className="h-4 w-4 text-rose-400 shrink-0" />
                        <span>
                          Cadastrar também como ataque rolável na aba{" "}
                          <strong className="text-white">Combate</strong>
                        </span>
                      </label>
                    )}
                  </div>

                  {/* Polished Sticky Footer with Quantity Stepper */}
                  <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/60 bg-[#141824] px-6 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                        Quantidade
                      </span>
                      <div className="inline-flex items-center rounded-xl border border-slate-700 bg-[#1B2030] p-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            setAddQuantity((q) => Math.max(1, q - 1))
                          }
                          disabled={addQuantity <= 1}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-700/60 hover:text-white disabled:opacity-35 transition-colors"
                          aria-label="Diminuir quantidade"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-9 text-center font-mono text-sm font-bold text-slate-100 tabular-nums">
                          {addQuantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setAddQuantity((q) => Math.min(99, q + 1))
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-700/60 hover:text-white transition-colors"
                          aria-label="Aumentar quantidade"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={onClose}>
                        Fechar
                      </Button>
                      <Button
                        variant="primary"
                        size="md"
                        onClick={handleAddSelected}
                      >
                        {justAddedId === selectedItem.id ? (
                          <>
                            <Check className="h-4 w-4" /> Adicionado!
                          </>
                        ) : (
                          <>
                            <Plus className="h-4 w-4" /> Adicionar ao Inventário
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center p-8 text-xs text-slate-400">
                  Selecione um item à esquerda para ver detalhes completos.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
