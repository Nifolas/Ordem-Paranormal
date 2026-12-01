"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Compass,
  Layers,
  Plus,
  Search,
  Shield,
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
  const [sourceFilter, setSourceFilter] = useState<"todos" | ContentSource>(
    "todos"
  );
  const [showSourcesPanel, setShowSourcesPanel] = useState(false);
  const [elementFilter, setElementFilter] = useState<
    "todos" | ParanormalElement
  >("todos");
  const [selectedPowerId, setSelectedPowerId] = useState<string | null>(null);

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
      return [
        ...BASE_PARANORMAL_POWERS,
        ...community.filter((p) => p.category === "paranormal"),
        ...hbPowers.filter((p) => p.category === "paranormal"),
      ];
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
    const q = search.trim().toLowerCase();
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
  }, [catalogList, search, sourceFilter, elementFilter, tab]);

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

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Catálogo de Habilidades & Poderes"
      description="Selecione uma categoria, inspecione pré-requisitos e efeitos completos no painel à direita e adicione à ficha."
      maxWidth="max-w-5xl w-[95vw]"
      heightClass="h-[88vh]"
      noPadding
    >
      <div className="flex flex-col h-full min-h-0 bg-[#141824] overflow-x-hidden">
        {/* Top Segmented Category Pills + Clean Filters */}
        <div className="shrink-0 border-b border-slate-700/60 bg-[#141824] px-5 py-3.5 space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id);
                    setSelectedPowerId(null);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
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
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar poder, efeito ou pré-requisito..."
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

                {onUpdateSources && (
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
                )}
              </div>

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

              {/* 5 Elements Quick Pills when on Paranormais */}
              {tab === "paranormais" && (
                <div className="flex flex-wrap items-center gap-1.5">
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
            className="flex-1 overflow-y-auto overflow-x-hidden p-6 max-w-2xl space-y-4"
          >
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

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-700/60">
              <Button variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" variant="primary">
                <Plus className="h-4 w-4" /> Adicionar à Ficha
              </Button>
            </div>
          </form>
        ) : (
          /* 2-Column Master-Detail Browser */
          <div className="flex-1 min-h-0 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-700/60 overflow-hidden">
            {/* Left Power List */}
            <div className="w-full md:w-[340px] lg:w-[370px] shrink-0 overflow-y-auto overflow-x-hidden p-3 space-y-2 bg-[#141824]">
              {filteredList.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-700/60 bg-[#1B2030] p-8 text-center text-xs text-slate-400">
                  Nenhum poder encontrado para os filtros aplicados.
                </div>
              ) : (
                filteredList.map((pw) => {
                  const active = selectedPower?.id === pw.id;
                  const req = checkPowerPrerequisites(agent, pw.prerequisites);
                  const hasIt = agent.abilities.some(
                    (a) => a.name.toLowerCase() === pw.name.toLowerCase()
                  );
                  const elStyle = pw.element ? ELEMENT_STYLES[pw.element] : null;
                  const costPill = getCostPillStyle(pw);

                  return (
                    <button
                      key={pw.id}
                      type="button"
                      onClick={() => setSelectedPowerId(pw.id)}
                      className={cn(
                        "group relative flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all overflow-hidden",
                        active
                          ? "bg-[#232A3E] border-indigo-400/70 shadow-md"
                          : "bg-[#1B2030] border-slate-700/50 hover:border-slate-500/80 hover:bg-[#202638]"
                      )}
                    >
                      {active && (
                        <span
                          className={cn(
                            "absolute inset-y-0 left-0 w-1 rounded-l-xl",
                            elStyle ? elStyle.dot : "bg-indigo-400"
                          )}
                        />
                      )}

                      {/* Left Thematic Icon */}
                      <div
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                          getPowerIconBoxCls(pw)
                        )}
                      >
                        {renderPowerIcon(pw, "sm")}
                      </div>

                      {/* Center Title + Subtitle */}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="truncate text-sm font-semibold text-slate-100 leading-tight">
                            {pw.name}
                          </span>
                          {hasIt && (
                            <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-slate-400 leading-none">
                          <span className="truncate">
                            {SOURCE_LABELS[pw.source]}
                          </span>
                          <SourceBadge source={pw.source} />
                          {pw.prerequisites && (
                            <span
                              className={cn(
                                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-mono text-[9px] font-semibold",
                                req.met
                                  ? "bg-emerald-500/15 text-emerald-300"
                                  : "bg-amber-500/15 text-amber-300"
                              )}
                            >
                              {req.met ? "✓ Cumpre" : `⚠ Requer`}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Right Cost Pill */}
                      <span
                        className={cn(
                          "shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold",
                          costPill.cls
                        )}
                      >
                        {costPill.label}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Right Detail Panel */}
            <div className="flex-1 min-w-0 flex flex-col min-h-0 bg-[#141824] overflow-hidden">
              {selectedPower ? (
                <>
                  <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-5 sm:p-6 space-y-5">
                    {/* Header Banner */}
                    <div
                      className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border border-slate-700/60 bg-[#1B2030] p-5 overflow-hidden"
                      style={{
                        backgroundImage: selectedPower.element
                          ? ELEMENT_BANNER_GLOW[selectedPower.element]
                          : "radial-gradient(circle at 14% 50%, rgba(99, 102, 241, 0.18), transparent 64%)",
                      }}
                    >
                      {/* Discreet Transcendence watermark for paranormal powers */}
                      {selectedPower.category === "paranormal" && (
                        <div className="pointer-events-none absolute -right-4 -bottom-4 opacity-[0.07]">
                          <GeneralSymbol
                            name="transcendencia"
                            className="h-32 w-32"
                          />
                        </div>
                      )}

                      <div
                        className={cn(
                          "relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border shadow-inner",
                          getPowerIconBoxCls(selectedPower)
                        )}
                      >
                        {renderPowerIcon(selectedPower, "lg")}
                      </div>

                      <div className="relative z-10 min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-900/70 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                            {SOURCE_LABELS[selectedPower.source]}
                          </span>
                          {selectedPower.classId && (
                            <span className="inline-flex items-center rounded-full border border-slate-600/70 bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-medium capitalize text-slate-200">
                              {selectedPower.classId}
                            </span>
                          )}
                          {selectedPower.element && (
                            <span
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase",
                                ELEMENT_STYLES[selectedPower.element].badge
                              )}
                            >
                              <span
                                className={cn(
                                  "h-1.5 w-1.5 rounded-full",
                                  ELEMENT_STYLES[selectedPower.element].dot
                                )}
                              />
                              {selectedPower.element}
                            </span>
                          )}
                          {(() => {
                            const costPill = getCostPillStyle(selectedPower);
                            return (
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold",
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
                  <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/60 bg-[#141824] px-6 py-4">
                    <div className="flex items-center gap-2 text-xs">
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

                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={onClose}>
                        Fechar
                      </Button>
                      <Button
                        variant="primary"
                        size="md"
                        onClick={() => handleConfirmAdd(selectedPower)}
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
