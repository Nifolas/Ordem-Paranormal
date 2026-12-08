"use client";

import React, { useDeferredValue, useEffect, useMemo, useState } from "react";
import { sortPowersCanonically } from "@/lib/element-order";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Compass,
  Layers,
  Plus,
  Search,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Wand2,
  Zap,
} from "lucide-react";
import type {
  AbilitySource,
  Agent,
  AgentAbility,
  ContentSource,
  ParanormalElement,
  PowerDefinition,
} from "@/types/ordem";
import { BASE_CLASS_POWERS } from "@/data/classPowers";
import { BASE_GENERAL_POWERS } from "@/data/generalPowers";
import { BASE_PARANORMAL_POWERS } from "@/data/paranormalPowers";
import { COMMUNITY_POWERS } from "@/data/supplements";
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
import { checkPowerPrerequisites } from "@/lib/ordem-rules";
import { cn, ELEMENT_STYLES, generateId } from "@/lib/utils";
import { CLASS_VISUALS, ELEMENT_VISUALS } from "@/lib/ui-icons";
import {
  ElementSymbol,
  ElementWatermark,
  GeneralSymbol,
} from "@/components/ui/ElementSymbol";
import { TermTooltip } from "@/components/ui/TermTooltip";
import { useAppStore } from "@/store/useAppStore";
import {
  Button,
  Input,
  Modal,
  Select,
  Textarea,
} from "@/components/ui/primitives";

type CatalogTab =
  | "classe"
  | "gerais"
  | "paranormais"
  | "versatilidade"
  | "homebrew"
  | "custom";

const PARANORMAL_ELEMENTS: ParanormalElement[] = [
  "Sangue",
  "Morte",
  "Conhecimento",
  "Energia",
  "Medo",
];

const ELEMENT_BANNER_GLOW: Record<ParanormalElement, string> = {
  Sangue:
    "radial-gradient(circle at 14% 50%, rgba(220, 38, 38, 0.24), transparent 64%)",
  Morte:
    "radial-gradient(circle at 14% 50%, rgba(161, 161, 170, 0.22), transparent 64%)",
  Conhecimento:
    "radial-gradient(circle at 14% 50%, rgba(234, 179, 8, 0.22), transparent 64%)",
  Energia:
    "radial-gradient(circle at 14% 50%, rgba(147, 51, 234, 0.24), transparent 64%)",
  Medo:
    "radial-gradient(circle at 14% 50%, rgba(226, 232, 240, 0.20), transparent 64%)",
  Variável:
    "radial-gradient(circle at 14% 50%, rgba(6, 182, 212, 0.22), transparent 64%)",
  Realidade:
    "radial-gradient(circle at 14% 50%, rgba(16, 185, 129, 0.20), transparent 64%)",
};

function getCostPillStyle(pw: PowerDefinition): {
  label: string;
  cls: string;
} {
  if (pw.peCost > 0) {
    return {
      label: `${pw.peCost} PE`,
      cls: "border-amber-500/40 bg-amber-500/15 text-amber-300",
    };
  }
  if (/\breação\b/i.test(pw.description)) {
    return {
      label: "Reação",
      cls: "border-cyan-500/40 bg-cyan-500/15 text-cyan-300",
    };
  }
  return {
    label: "Passiva",
    cls: "border-slate-600/70 bg-slate-800/80 text-slate-300",
  };
}

const CATALOG_BATCH_SIZE = 40;

const PowerListRow = React.memo(function PowerListRow({
  pw,
  active,
  hasIt,
  prereqMet,
  onSelect,
  onQuickAdd,
}: {
  pw: PowerDefinition;
  active: boolean;
  hasIt: boolean;
  prereqMet: boolean;
  onSelect: (id: string) => void;
  onQuickAdd: (pw: PowerDefinition) => void;
}) {
  const elStyle = pw.element ? ELEMENT_STYLES[pw.element] : null;
  const costPill = getCostPillStyle(pw);

  return (
    <div
      className={cn(
        "group relative flex w-full items-center gap-2 rounded-[3px] border border-l-2 px-2.5 py-2 text-left transition-colors overflow-hidden vera-list-row",
        elStyle ? elStyle.borderLeft : "border-l-[#3E3E4B]",
        active
          ? "bg-[#22222A] border-[#ECECEF]"
          : "bg-[#1B1B21] border-[#292932] hover:border-[#3E3E4B] hover:bg-[#1F1F27]"
      )}
    >
      <button
        type="button"
        onClick={() => onSelect(pw.id)}
        className="flex min-w-0 flex-1 items-center gap-2.5 text-left focus:outline-none touch-manipulation"
      >
        {pw.element && (
          <ElementSymbol
            element={pw.element}
            colored
            className="h-4 w-4 shrink-0"
          />
        )}

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="truncate text-sm font-semibold text-[#ECECEF] leading-tight">
              {pw.name}
            </span>
            {hasIt && (
              <Check
                className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                strokeWidth={1.5}
              />
            )}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-[#9A9AA6] leading-none">
            <span className="truncate">{SOURCE_LABELS[pw.source]}</span>
            <SourceBadge source={pw.source} />
            {pw.prerequisites && (
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-[2px] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase",
                  prereqMet
                    ? "bg-emerald-950/60 text-emerald-300 border border-emerald-800/50"
                    : "bg-amber-950/60 text-amber-300 border border-amber-800/50"
                )}
              >
                {prereqMet ? "✓ Cumpre" : "⚠ Requer"}
              </span>
            )}
          </div>
        </div>

        <span
          className={cn(
            "shrink-0 rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase",
            costPill.cls
          )}
        >
          {costPill.label}
        </span>
      </button>

      {/* Botão rápido + para adicionar diretamente no celular ou desktop */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onQuickAdd(pw);
        }}
        title={`Adicionar ${pw.name} à ficha`}
        aria-label={`Adicionar ${pw.name} à ficha`}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-[#292932] bg-[#141418] text-[#ECECEF] hover:border-[#ECECEF] hover:bg-[#ECECEF] hover:text-[#0D0D10] transition-colors touch-manipulation"
      >
        <Plus className="h-4 w-4" strokeWidth={1.75} />
      </button>
    </div>
  );
});

export function AbilitiesCatalogModal({
  open,
  onClose,
  agent,
  onAddAbility,
  onUpdateSources,
}: {
  open: boolean;
  onClose: () => void;
  agent: Agent;
  onAddAbility: (ability: AgentAbility, isTranscender: boolean) => void;
  onUpdateSources?: (
    updater: (prev: ContentSource[] | undefined) => ContentSource[]
  ) => void;
}) {
  const { homebrew } = useAppStore();

  const [tab, setTab] = useState<CatalogTab>("classe");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [sourceFilter, setSourceFilter] = useState<"todos" | ContentSource>(
    "todos"
  );
  const [showSourcesPanel, setShowSourcesPanel] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileViewingDetail, setMobileViewingDetail] = useState(false);
  const [visibleCount, setVisibleCount] = useState(CATALOG_BATCH_SIZE);
  const [elementFilter, setElementFilter] = useState<
    "todos" | ParanormalElement
  >("todos");
  const [selectedPowerId, setSelectedPowerId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setMobileViewingDetail(false);
      setMobileFiltersOpen(false);
    }
  }, [open]);

  useEffect(() => {
    setVisibleCount(CATALOG_BATCH_SIZE);
  }, [tab, deferredSearch, sourceFilter, elementFilter]);

  // Custom ability form state
  const [cName, setCName] = useState("");
  const [cSource, setCSource] = useState<AbilitySource>("Classe");
  const [cElement, setCElement] = useState<"" | ParanormalElement>("");
  const [cPe, setCPe] = useState(0);
  const [cDesc, setCDesc] = useState("");
  const [cAffinity, setCAffinity] = useState("");
  const [cTranscender, setCTranscender] = useState(false);

  const catalogList: PowerDefinition[] = useMemo(() => {
    const hbPowers = homebrew.powers ?? [];
    const community = filterByEnabledSources(
      COMMUNITY_POWERS,
      agent.enabledSources
    );
    if (tab === "classe") {
      return [
        ...BASE_CLASS_POWERS.filter((p) => p.classId === agent.classId),
        ...community.filter(
          (p) => p.category === "classe" && p.classId === agent.classId
        ),
        ...hbPowers.filter(
          (p) => p.category === "classe" && p.classId === agent.classId
        ),
      ];
    }
    if (tab === "gerais") {
      return [
        ...BASE_GENERAL_POWERS,
        ...community.filter((p) => p.category === "geral"),
        ...hbPowers.filter((p) => p.category === "geral"),
      ];
    }
    if (tab === "paranormais") {
      return sortPowersCanonically([
        ...BASE_PARANORMAL_POWERS,
        ...community.filter((p) => p.category === "paranormal"),
        ...hbPowers.filter((p) => p.category === "paranormal"),
      ]);
    }
    if (tab === "versatilidade") {
      return [
        ...BASE_CLASS_POWERS.filter((p) => p.classId !== agent.classId),
        ...community.filter(
          (p) => p.category === "classe" && p.classId !== agent.classId
        ),
      ];
    }
    if (tab === "homebrew") {
      const legacyAsPowers: PowerDefinition[] = (homebrew.abilities ?? []).map(
        (ab) => ({
          id: ab.id,
          name: ab.name,
          category: ab.element ? "paranormal" : "geral",
          element: ab.element,
          peCost: ab.peCost,
          description: ab.description,
          affinityDescription: ab.affinityDescription,
          source: "homebrew",
        })
      );
      return [...hbPowers, ...legacyAsPowers];
    }
    return [];
  }, [
    tab,
    agent.classId,
    agent.enabledSources,
    homebrew.powers,
    homebrew.abilities,
  ]);

  const filteredList = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return catalogList.filter((p) => {
      if (sourceFilter !== "todos" && p.source !== sourceFilter) return false;
      if (
        tab === "paranormais" &&
        elementFilter !== "todos" &&
        p.element !== elementFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.prerequisites?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [catalogList, deferredSearch, sourceFilter, elementFilter, tab]);

  const ownedNamesSet = useMemo(
    () => new Set(agent.abilities.map((a) => a.name.toLowerCase())),
    [agent.abilities]
  );

  const visibleList = useMemo(
    () => filteredList.slice(0, visibleCount),
    [filteredList, visibleCount]
  );

  const selectedPower = useMemo(() => {
    if (filteredList.length === 0) return null;
    return (
      filteredList.find((p) => p.id === selectedPowerId) ?? filteredList[0]
    );
  }, [filteredList, selectedPowerId]);

  const alreadyHasSelected = useMemo(() => {
    if (!selectedPower) return false;
    return agent.abilities.some(
      (a) => a.name.toLowerCase() === selectedPower.name.toLowerCase()
    );
  }, [agent.abilities, selectedPower]);

  const prereqCheck = useMemo(() => {
    if (!selectedPower) return { met: true, missing: [] };
    return checkPowerPrerequisites(agent, selectedPower.prerequisites);
  }, [agent, selectedPower]);

  const handleConfirmAdd = (pw: PowerDefinition) => {
    const isTrans = pw.name.toLowerCase().startsWith("transcender");
    const ability: AgentAbility = {
      id: generateId("ab"),
      name: pw.name,
      source:
        pw.source === "homebrew"
          ? "Homebrew"
          : pw.category === "paranormal"
          ? "Paranormal"
          : pw.category === "geral"
          ? "Geral"
          : "Classe",
      peCost: pw.peCost,
      element: pw.element,
      description: pw.description,
      affinityDescription: pw.affinityDescription,
      hasAffinity: Boolean(
        pw.category === "paranormal" &&
          agent.affinityElement &&
          pw.element === agent.affinityElement
      ),
      isTranscender: isTrans,
      bookSource: pw.source,
    };
    onAddAbility(ability, isTrans);
    onClose();
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim()) return;
    const ability: AgentAbility = {
      id: generateId("ab"),
      name: cName.trim(),
      source: cSource,
      peCost: cPe,
      element: cElement || undefined,
      description: cDesc.trim(),
      affinityDescription: cAffinity.trim() || undefined,
      hasAffinity: false,
      isTranscender: cTranscender,
      bookSource: "homebrew",
    };
    onAddAbility(ability, cTranscender);
    setCName("");
    setCDesc("");
    setCAffinity("");
    setCPe(0);
    onClose();
  };

  const tabs: {
    id: CatalogTab;
    label: string;
    icon: React.ReactNode;
    activeCls: string;
  }[] = [
    {
      id: "classe",
      label: "Poderes de Classe",
      icon: <Shield className="h-3.5 w-3.5 text-amber-400" />,
      activeCls: "border-amber-400/70 bg-amber-500/15 text-white",
    },
    {
      id: "gerais",
      label: "Poderes Gerais",
      icon: <Compass className="h-3.5 w-3.5 text-sky-400" />,
      activeCls: "border-sky-400/70 bg-sky-500/15 text-white",
    },
    {
      id: "paranormais",
      label: "Paranormais",
      icon: <Wand2 className="h-3.5 w-3.5 text-purple-400" />,
      activeCls: "border-purple-400/70 bg-purple-500/15 text-white",
    },
    {
      id: "versatilidade",
      label: "Versatilidade / Outras",
      icon: <Layers className="h-3.5 w-3.5 text-emerald-400" />,
      activeCls: "border-emerald-400/70 bg-emerald-500/15 text-white",
    },
    {
      id: "homebrew",
      label: "Homebrew",
      icon: <Sparkles className="h-3.5 w-3.5 text-pink-400" />,
      activeCls: "border-pink-400/70 bg-pink-500/15 text-white",
    },
    {
      id: "custom",
      label: "Criar Custom",
      icon: <Plus className="h-3.5 w-3.5 text-indigo-300" />,
      activeCls: "border-indigo-400 bg-indigo-500/20 text-white",
    },
  ];

  const renderPowerIcon = (pw: PowerDefinition, size: "sm" | "lg" = "sm") => {
    const dim = size === "lg" ? "h-9 w-9" : "h-5 w-5";
    const icDim = size === "lg" ? "h-6 w-6" : "h-4 w-4";
    if (pw.element) {
      return <ElementSymbol element={pw.element} className={dim} />;
    }
    if (pw.classId && CLASS_VISUALS[pw.classId]) {
      const ClsIcon = CLASS_VISUALS[pw.classId].icon;
      return <ClsIcon className={icDim} />;
    }
    if (pw.category === "geral") {
      return <Compass className={icDim} />;
    }
    return <Sparkles className={icDim} />;
  };

  const getPowerIconBoxCls = (pw: PowerDefinition) => {
    if (pw.element && ELEMENT_STYLES[pw.element]) {
      return ELEMENT_STYLES[pw.element].badge;
    }
    if (pw.classId && CLASS_VISUALS[pw.classId]) {
      return CLASS_VISUALS[pw.classId].iconBoxCls;
    }
    if (pw.category === "geral") {
      return "border-sky-500/35 bg-sky-500/10 text-sky-300";
    }
    return "border-indigo-500/35 bg-indigo-500/10 text-indigo-300";
  };

  const activeFilterCount =
    (sourceFilter !== "todos" ? 1 : 0) +
    (tab === "paranormais" && elementFilter !== "todos" ? 1 : 0);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Catálogo de Habilidades & Poderes"
      description="Selecione uma categoria, inspecione pré-requisitos e efeitos completos no painel à direita e adicione à ficha."
      maxWidth="lg:max-w-5xl lg:w-[95vw]"
      heightClass="lg:h-[88vh]"
      fullScreenMobile
      noPadding
    >
      <div className="flex flex-col flex-1 h-full min-h-0 bg-[#141824] overflow-hidden">
        {/* Top Segmented Category Pills + Clean Filters (hidden on mobile when inspecting detail) */}
        <div
          className={cn(
            "vera-modal-filters shrink-0 border-b border-slate-700/60 bg-[#141824] px-3 py-2 lg:px-5 lg:py-3.5 space-y-2 lg:space-y-3",
            mobileViewingDetail && tab !== "custom" && "hidden lg:block"
          )}
        >
          <div className="flex flex-nowrap lg:flex-wrap items-center gap-1.5 overflow-x-auto vera-no-scrollbar pb-0.5 lg:pb-0">
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id);
                    setSelectedPowerId(null);
                    setMobileViewingDetail(false);
                  }}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 lg:px-3 lg:py-1.5 text-[11px] lg:text-xs font-medium whitespace-nowrap transition-colors touch-manipulation",
                    t.id === "custom" && !active && "border-dashed border-slate-600 text-indigo-300",
                    active
                      ? t.activeCls
                      : "border-slate-700/70 bg-[#1B2030] text-slate-300 hover:border-slate-500 hover:text-white"
                  )}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {tab !== "custom" && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="relative flex-1 min-w-0">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar poder, efeito ou pré-requisito..."
                    className="h-8 lg:h-9 pl-9 text-xs rounded-xl"
                  />
                </div>

                {/* Mobile collapsible Filters button */}
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((v) => !v)}
                  className={cn(
                    "lg:hidden inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl border px-2.5 font-mono text-[11px] transition-colors touch-manipulation",
                    mobileFiltersOpen || activeFilterCount > 0
                      ? "border-indigo-400 bg-indigo-500/20 text-white"
                      : "border-slate-700/70 bg-[#1B2030] text-slate-300"
                  )}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Filtros</span>
                  {activeFilterCount > 0 && (
                    <span className="rounded-full bg-indigo-400/30 px-1.5 text-[10px]">
                      {activeFilterCount}
                    </span>
                  )}
                </button>

                {/* Desktop inline controls */}
                <div className="hidden lg:flex items-center gap-2 shrink-0">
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

                  {onUpdateSources && (
                    <button
                      type="button"
                      onClick={() => setShowSourcesPanel((v) => !v)}
                      className={cn(
                        "h-9 rounded-xl border px-3 font-mono text-[11px] transition-colors touch-manipulation",
                        showSourcesPanel
                          ? "border-indigo-400 bg-indigo-500/20 text-white"
                          : "border-slate-700/70 bg-[#1B2030] text-slate-300 hover:border-slate-500 hover:text-white"
                      )}
                    >
                      {showSourcesPanel ? "Ocultar Fontes" : "Fontes & Suplementos"}
                    </button>
                  )}
                </div>
              </div>

              {/* Mobile expanded filters drawer */}
              {mobileFiltersOpen && (
                <div className="lg:hidden space-y-2 rounded-lg border border-slate-700/60 bg-[#1B2030] p-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Select
                      value={sourceFilter}
                      onChange={(e) =>
                        setSourceFilter(e.target.value as "todos" | ContentSource)
                      }
                      className="h-8 flex-1 min-w-[140px] text-xs rounded-lg"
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

                    {onUpdateSources && (
                      <button
                        type="button"
                        onClick={() => setShowSourcesPanel((v) => !v)}
                        className={cn(
                          "h-8 rounded-lg border px-2.5 font-mono text-[10px] transition-colors touch-manipulation",
                          showSourcesPanel
                            ? "border-indigo-400 bg-indigo-500/20 text-white"
                            : "border-slate-700/70 bg-[#141418] text-slate-300"
                        )}
                      >
                        {showSourcesPanel ? "Ocultar Fontes" : "Suplementos"}
                      </button>
                    )}
                  </div>

                  {tab === "paranormais" && (
                    <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto vera-no-scrollbar">
                      <button
                        type="button"
                        onClick={() => setElementFilter("todos")}
                        className={cn(
                          "shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap touch-manipulation",
                          elementFilter === "todos"
                            ? "border-indigo-400 bg-indigo-500/20 text-white"
                            : "border-slate-700/70 bg-[#141418] text-slate-300"
                        )}
                      >
                        Todos
                      </button>
                      {PARANORMAL_ELEMENTS.map((el) => {
                        const st = ELEMENT_STYLES[el];
                        const ev = ELEMENT_VISUALS[el];
                        const ElIcon = ev.icon;
                        const active = elementFilter === el;
                        return (
                          <button
                            key={el}
                            type="button"
                            onClick={() =>
                              setElementFilter(active ? "todos" : el)
                            }
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap touch-manipulation",
                              active
                                ? st.badge
                                : "border-slate-700/70 bg-[#141418] text-slate-300"
                            )}
                          >
                            <ElIcon className={cn("h-3 w-3", ev.iconColor)} />
                            {el}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {onUpdateSources && showSourcesPanel && (
                <div className="rounded-xl border border-slate-700/60 bg-[#1B2030] p-3">
                  <SourceToggleGroup
                    compact
                    enabled={agent.enabledSources}
                    onToggle={(src) =>
                      onUpdateSources((prev) => toggleSourceList(prev, src))
                    }
                    onSetCommunity={(on) =>
                      onUpdateSources((prev) => setCommunityList(prev, on))
                    }
                  />
                </div>
              )}

              {/* 5 Elements Quick Pills when on Paranormais (Desktop inline) */}
              {tab === "paranormais" && (
                <div className="hidden lg:flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setElementFilter("todos")}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                      elementFilter === "todos"
                        ? "border-indigo-400 bg-indigo-500/20 text-white"
                        : "border-slate-700/70 bg-[#1B2030] text-slate-300 hover:text-white"
                    )}
                  >
                    Todos Elementos
                  </button>
                  {PARANORMAL_ELEMENTS.map((el) => {
                    const st = ELEMENT_STYLES[el];
                    const ev = ELEMENT_VISUALS[el];
                    const ElIcon = ev.icon;
                    const active = elementFilter === el;
                    return (
                      <button
                        key={el}
                        type="button"
                        onClick={() =>
                          setElementFilter(active ? "todos" : el)
                        }
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                          active
                            ? st.badge
                            : "border-slate-700/70 bg-[#1B2030] text-slate-300 hover:text-white"
                        )}
                      >
                        <ElIcon className={cn("h-3 w-3", ev.iconColor)} />
                        {el}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {tab === "custom" ? (
          <form
            onSubmit={handleCreateCustom}
            className="flex flex-1 flex-col min-h-0 overflow-hidden"
          >
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain vera-touch-scroll p-4 sm:p-6 max-w-2xl space-y-4">
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                Nome da Habilidade *
              </label>
              <Input
                required
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder="Ex: Golpe Especial, Poder Customizado..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                  Categoria
                </label>
                <Select
                  value={cSource}
                  onChange={(e) => setCSource(e.target.value as AbilitySource)}
                >
                  <option value="Classe">Classe</option>
                  <option value="Geral">Geral</option>
                  <option value="Paranormal">Paranormal</option>
                  <option value="Trilha">Trilha</option>
                  <option value="Origem">Origem</option>
                  <option value="Homebrew">Homebrew</option>
                </Select>
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                  Elemento (Opcional)
                </label>
                <Select
                  value={cElement}
                  onChange={(e) =>
                    setCElement(e.target.value as "" | ParanormalElement)
                  }
                >
                  <option value="">Nenhum</option>
                  {PARANORMAL_ELEMENTS.map((el) => (
                    <option key={el} value={el}>
                      {el}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                  Custo PE
                </label>
                <Input
                  type="number"
                  min={0}
                  value={cPe}
                  onChange={(e) => setCPe(Number(e.target.value) || 0)}
                  className="font-mono"
                />
              </div>
            </div>

            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                Descrição / Efeito Base *
              </label>
              <Textarea
                required
                rows={4}
                value={cDesc}
                onChange={(e) => setCDesc(e.target.value)}
                placeholder="Descreva regras, execução e bônus..."
              />
            </div>

            {cSource === "Paranormal" && (
              <div>
                <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1">
                  Efeito de Afinidade (NEX 50%+, opcional)
                </label>
                <Textarea
                  rows={2}
                  value={cAffinity}
                  onChange={(e) => setCAffinity(e.target.value)}
                  placeholder="Efeito adicional com Afinidade..."
                />
              </div>
            )}

            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={cTranscender}
                onChange={(e) => setCTranscender(e.target.checked)}
              />
              Conta como Transcender (reduz ganho de SAN máxima do nível)
            </label>
            </div>

            <div className="shrink-0 sticky bottom-0 flex justify-end gap-2 border-t border-slate-700/60 bg-[#141824] px-4 py-3 pb-[max(0.85rem,env(safe-area-inset-bottom))]">
              <Button variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" variant="primary" className="flex-1 sm:flex-initial">
                <Plus className="h-4 w-4" /> Adicionar à Ficha
              </Button>
            </div>
          </form>
        ) : (
          /* 2-Column Master-Detail Browser (Desktop) / Full-Screen Master->Detail (Mobile < lg) */
          <div className="flex-1 min-h-0 flex flex-col lg:flex-row lg:divide-x divide-[#292932] overflow-hidden">
            {/* Left Power List */}
            <div
              className={cn(
                "w-full lg:w-[370px] flex-1 lg:flex-none min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain vera-touch-scroll p-3 space-y-1.5 bg-[#141418]",
                mobileViewingDetail ? "hidden lg:block" : "block"
              )}
            >
              {filteredList.length === 0 ? (
                <div className="rounded-[3px] border border-dashed border-[#292932] bg-[#1B1B21] p-8 text-center text-xs text-[#9A9AA6]">
                  Nenhum poder encontrado para os filtros aplicados.
                </div>
              ) : (
                <>
                  {visibleList.map((pw) => {
                    const active = selectedPower?.id === pw.id;
                    const req = pw.prerequisites
                      ? checkPowerPrerequisites(agent, pw.prerequisites)
                      : { met: true };
                    const hasIt = ownedNamesSet.has(pw.name.toLowerCase());
                    return (
                      <PowerListRow
                        key={pw.id}
                        pw={pw}
                        active={active}
                        hasIt={hasIt}
                        prereqMet={req.met}
                        onSelect={(id) => {
                          setSelectedPowerId(id);
                          setMobileViewingDetail(true);
                        }}
                        onQuickAdd={handleConfirmAdd}
                      />
                    );
                  })}
                  {filteredList.length > visibleList.length && (
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleCount((c) => c + CATALOG_BATCH_SIZE)
                      }
                      className="w-full rounded-[3px] border border-[#292932] bg-[#1B1B21] py-2.5 font-mono text-xs text-[#ECECEF] hover:border-[#3E3E4B] hover:bg-[#23232B] transition-colors touch-manipulation"
                    >
                      Mostrar mais ({filteredList.length - visibleList.length} restantes)
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Right Detail Panel */}
            <div
              className={cn(
                "flex-1 min-w-0 flex-col min-h-0 bg-[#141418] overflow-hidden",
                mobileViewingDetail ? "flex" : "hidden lg:flex"
              )}
            >
              {selectedPower ? (
                <>
                  {/* Mobile sticky back bar */}
                  <div className="lg:hidden shrink-0 flex items-center justify-between gap-2 border-b border-[#292932] bg-[#141418] px-3 py-2">
                    <button
                      type="button"
                      onClick={() => setMobileViewingDetail(false)}
                      className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#292932] bg-[#1B1B21] px-2.5 py-1 text-xs font-medium text-[#ECECEF] touch-manipulation"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Voltar à lista
                    </button>
                    <span className="truncate font-mono text-[11px] text-[#9A9AA6]">
                      {selectedPower.name}
                    </span>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain vera-touch-scroll p-4 sm:p-6 space-y-4 sm:space-y-5">
                    {/* Header Banner (Dossiê Técnico) */}
                    <div className="relative overflow-hidden rounded-[3px] border border-[#292932] bg-[#1B1B21] p-5">
                      {selectedPower.element ? (
                        <ElementWatermark
                          element={selectedPower.element}
                          className="absolute right-4 top-1/2 -translate-y-1/2 h-24 w-24 opacity-[0.14]"
                        />
                      ) : selectedPower.category === "paranormal" ? (
                        <div className="pointer-events-none absolute -right-4 -bottom-4 opacity-[0.07]">
                          <GeneralSymbol
                            name="transcendencia"
                            className="h-28 w-28"
                          />
                        </div>
                      ) : null}

                      <div className="relative z-10 min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center rounded-[2px] border border-[#292932] bg-[#141418] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                            {SOURCE_LABELS[selectedPower.source]}
                          </span>
                          {selectedPower.classId && (
                            <span className="inline-flex items-center rounded-[2px] border border-[#292932] bg-[#141418] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#ECECEF]">
                              {selectedPower.classId}
                            </span>
                          )}
                          {selectedPower.element && (
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                                ELEMENT_STYLES[selectedPower.element].badge
                              )}
                            >
                              {selectedPower.element}
                            </span>
                          )}
                          {(() => {
                            const costPill = getCostPillStyle(selectedPower);
                            return (
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase",
                                  costPill.cls
                                )}
                              >
                                {selectedPower.peCost > 0 && (
                                  <Zap className="h-3 w-3" />
                                )}
                                {costPill.label}
                              </span>
                            );
                          })()}
                        </div>

                        <h3 className="font-display text-2xl font-bold tracking-tight text-slate-100 leading-tight">
                          {selectedPower.name}
                        </h3>
                      </div>
                    </div>

                    {/* Prerequisite Banner */}
                    {selectedPower.prerequisites && (
                      <div
                        className={cn(
                          "rounded-xl border px-4 py-3 flex items-start gap-3 text-xs",
                          prereqCheck.met
                            ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
                            : "border-amber-500/35 bg-amber-500/10 text-amber-200"
                        )}
                      >
                        {prereqCheck.met ? (
                          <Check className="h-4 w-4 shrink-0 mt-0.5 text-emerald-400" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
                        )}
                        <div className="space-y-0.5">
                          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                            Pré-requisito: {selectedPower.prerequisites}
                          </p>
                          <p className="text-xs opacity-90">
                            {prereqCheck.met
                              ? "Este agente cumpre todos os pré-requisitos."
                              : `Faltando na ficha atual: ${prereqCheck.missing.join(", ")} (ainda é possível adicionar manualmente).`}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Efeito Base Card */}
                    <div className="rounded-xl border border-slate-700/50 bg-[#1B2030] p-5 space-y-2.5">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 block">
                        Efeito Base
                      </span>
                      <p className="text-[14px] leading-relaxed text-slate-200 whitespace-pre-line">
                        {selectedPower.description}
                      </p>
                    </div>

                    {/* Afinidade Card (NEX 50%+) */}
                    {selectedPower.affinityDescription && (
                      <div
                        className={cn(
                          "rounded-xl border bg-[#1B2030] p-5 space-y-2",
                          selectedPower.element
                            ? ELEMENT_STYLES[selectedPower.element].border
                            : "border-amber-400/40"
                        )}
                        style={{
                          backgroundImage: selectedPower.element
                            ? ELEMENT_BANNER_GLOW[selectedPower.element]
                            : undefined,
                        }}
                      >
                        <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300">
                          <Sparkles className="h-3.5 w-3.5" />
                          <TermTooltip
                            term="Afinidade"
                            label="Afinidade (NEX 50%+)"
                          />
                        </div>
                        <p className="text-[14px] leading-relaxed text-slate-200 whitespace-pre-line">
                          {selectedPower.affinityDescription}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Sticky Add Footer */}
                  <div className="shrink-0 sticky bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-slate-700/60 bg-[#141824] px-3.5 pt-2.5 pb-[max(0.85rem,env(safe-area-inset-bottom))] lg:px-6 lg:py-4">
                    <div className="hidden sm:flex items-center gap-2 text-xs">
                      {alreadyHasSelected ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 font-medium text-emerald-300">
                          <Check className="h-3.5 w-3.5" /> Já está na ficha
                        </span>
                      ) : selectedPower.name
                          .toLowerCase()
                          .startsWith("transcender") ? (
                        <span className="text-amber-300 font-mono text-[11px]">
                          Reduz automaticamente o ganho de SAN deste NEX
                        </span>
                      ) : (
                        <span className="text-slate-400 font-mono text-[11px]">
                          Pronto para adicionar à ficha
                        </span>
                      )}
                    </div>

                    <div className="flex w-full sm:w-auto items-center justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={onClose}
                        className="hidden sm:inline-flex"
                      >
                        Fechar
                      </Button>
                      <Button
                        variant="primary"
                        size="md"
                        onClick={() => handleConfirmAdd(selectedPower)}
                        className="w-full sm:w-auto"
                      >
                        <Plus className="h-4 w-4" /> Adicionar à Ficha
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center p-8 text-xs text-slate-400">
                  Selecione um poder na lista ao lado para inspecionar os detalhes.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
