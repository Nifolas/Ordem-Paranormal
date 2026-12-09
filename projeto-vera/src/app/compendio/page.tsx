"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { SigilText } from "@/components/ui/SigilText";
import {
  ArrowLeft,
  ArrowUpRight,
  Backpack,
  BookOpen,
  Briefcase,
  ChevronRight,
  Compass,
  Flame,
  Heart,
  Layers,
  LayoutGrid,
  List,
  Search,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import type {
  ClassDefinition as AgentClassDefinition,
  AgentClassId,
  AgentRitual,
  ContentSource,
  CurseDefinition,
  InventoryItem,
  ItemCategoryType,
  ModificationDefinition,
  OriginDefinition,
  ParanormalElement,
  PowerDefinition,
  Threat,
  TrailDefinition,
} from "@/types/ordem";
import { BASE_ORIGINS } from "@/data/origins";
import { ALL_CLASSES } from "@/data/classes";
import { BASE_TRAILS } from "@/data/trails";
import { BASE_CLASS_POWERS } from "@/data/classPowers";
import { BASE_GENERAL_POWERS } from "@/data/generalPowers";
import { BASE_PARANORMAL_POWERS } from "@/data/paranormalPowers";
import { BASE_RITUALS } from "@/data/rituals";
import {
  BASE_CURSES,
  BASE_ITEMS,
  BASE_MODIFICATIONS,
  ITEM_CATEGORY_META,
} from "@/data/equipment";
import {
  COMMUNITY_CURSES,
  COMMUNITY_ITEMS,
  COMMUNITY_MODIFICATIONS,
  COMMUNITY_ORIGINS,
  COMMUNITY_POWERS,
  COMMUNITY_RITUALS,
  COMMUNITY_THREATS,
  COMMUNITY_TRAILS,
} from "@/data/supplements";
import { SKILLS_BY_KEY } from "@/data/skills";
import {
  DEFAULT_ENABLED_SOURCES,
  filterByEnabledSources,
} from "@/lib/sources";
import {
  SourceBadge,
  SourceToggleGroup,
  setCommunityList,
  toggleSourceList,
} from "@/components/SourceToggles";
import {
  normalizeItemCategoryType,
} from "@/lib/ordem-rules";
import { groupModificationsByCategory } from "@/lib/equipment-mods";
import {
  CLASS_VISUALS,
  ELEMENT_VISUALS,
  getItemVisualIcon,
  ITEM_CATEGORY_VISUALS,
} from "@/lib/ui-icons";
import { TermTooltip } from "@/components/ui/TermTooltip";
import { GeneralSymbol } from "@/components/ui/ElementSymbol";
import { BeginnerGuideContent } from "@/components/guide/BeginnerGuideModal";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { Badge, Button, Card, EmptyState, Input, Modal } from "@/components/ui/primitives";
import {
  buildGroupTokenGallery,
  groupBestiaryThreats,
  type BestiaryGroup,
} from "@/lib/bestiary-groups";
import {
  sortBestiaryGroupsCanonically,
  sortByElementThenName,
  sortPowersCanonically,
  sortRitualsCanonically,
  sortThreatsCanonically,
} from "@/lib/element-order";
import { CreatureAssetsPopup } from "@/components/bestiary/CreatureAssetsPopup";
import { CreatureDetailModal } from "@/components/bestiary/CreatureDetailModal";
import { CompendiumRitualsSection } from "@/components/compendio/CompendiumRitualsSection";
import { CompendiumBestiarySection } from "@/components/compendio/CompendiumBestiarySection";
import { CompendiumDetailModals } from "@/components/compendio/CompendiumDetailModals";

type HubSectionId =
  | "hub"
  | "guia"
  | "origens"
  | "classes"
  | "poderes"
  | "rituais"
  | "equipamentos"
  | "bestiario";

type PowerSubmenu = "todos" | "classe" | "geral" | "paranormal";
type EquipmentSubmenu =
  | "todos"
  | ItemCategoryType
  | "modificacoes"
  | "maldicoes";

const ROMAN_CAT: Record<number, string> = {
  0: "0",
  1: "I",
  2: "II",
  3: "III",
  4: "IV",
};

export default function CompendioHubPage() {
  const { threats, homebrew } = useAppStore();

  const [section, setSection] = useState<HubSectionId>("hub");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const globalSearchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sections: HubSectionId[] = [
      "guia",
      "origens",
      "classes",
      "poderes",
      "rituais",
      "equipamentos",
      "bestiario",
    ];
    const syncFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const secParam = params.get("sec") as HubSectionId | null;
      const hashTarget = window.location.hash.slice(1) as HubSectionId;
      if (secParam && sections.includes(secParam)) {
        setSection(secParam);
      } else if (sections.includes(hashTarget)) {
        setSection(hashTarget);
      }
      const qParam = params.get("q");
      if (qParam !== null) setSearch(qParam);
    };
    syncFromUrl();
    window.addEventListener("hashchange", syncFromUrl);
    return () => window.removeEventListener("hashchange", syncFromUrl);
  }, []);

  // Sincroniza seção e busca na URL sem recarregar a página
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (section !== "hub") params.set("sec", section);
    else params.delete("sec");
    if (search.trim()) params.set("q", search.trim());
    else params.delete("q");
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
    window.history.replaceState(null, "", nextUrl);
  }, [section, search]);

  // Atalho "/" para focar a busca global do Compêndio
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault();
      globalSearchRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
  const [enabledSources, setEnabledSources] = useState<ContentSource[]>([
    ...DEFAULT_ENABLED_SOURCES,
    "guia_confidencial_vol1",
    "misterios_do_outro_lado",
    "grimorio_do_cataclisma",
  ]);
  const [showSourcesPanel, setShowSourcesPanel] = useState(false);

  // Submenus (Menu -> Submenu -> Conteúdo)
  const [selectedClassFilter, setSelectedClassFilter] = useState<
    "todas" | AgentClassId
  >("todas");
  const [powerSubmenu, setPowerSubmenu] = useState<PowerSubmenu>("todos");
  const [powerElementFilter, setPowerElementFilter] = useState<
    "Todos" | ParanormalElement
  >("Todos");
  const [ritualElementFilter, setRitualElementFilter] = useState<
    "Todos" | ParanormalElement
  >("Todos");
  const [ritualCircleFilter, setRitualCircleFilter] = useState<number>(0);
  const [equipSubmenu, setEquipSubmenu] = useState<EquipmentSubmenu>("todos");
  const [bestiaryElementFilter, setBestiaryElementFilter] = useState<
    "Todos" | ParanormalElement | "Realidade"
  >("Todos");

  // Detail modal state (progressive disclosure on click)
  const [detailOrigin, setDetailOrigin] = useState<OriginDefinition | null>(
    null
  );
  const [detailTrail, setDetailTrail] = useState<TrailDefinition | null>(null);
  const [detailClass, setDetailClass] = useState<AgentClassDefinition | null>(
    null
  );
  const [detailPower, setDetailPower] = useState<PowerDefinition | null>(null);
  const [detailRitual, setDetailRitual] = useState<AgentRitual | null>(null);
  const [detailItem, setDetailItem] = useState<InventoryItem | null>(null);
  const [detailMod, setDetailMod] = useState<ModificationDefinition | null>(
    null
  );
  const [detailCurse, setDetailCurse] = useState<CurseDefinition | null>(null);
  const [detailThreat, setDetailThreat] = useState<Threat | null>(null);
  const [detailThreatGroup, setDetailThreatGroup] = useState<BestiaryGroup | null>(null);
  const [assetsPopupTarget, setAssetsPopupTarget] = useState<BestiaryGroup | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Aggregated catalogs filtered by enabled sources
  const allOrigins = useMemo(
    () =>
      filterByEnabledSources(
        [...BASE_ORIGINS, ...COMMUNITY_ORIGINS, ...homebrew.origins],
        enabledSources
      ),
    [enabledSources, homebrew.origins]
  );

  const allClasses = useMemo(
    () => filterByEnabledSources(ALL_CLASSES, enabledSources),
    [enabledSources]
  );

  const allTrails = useMemo(
    () =>
      filterByEnabledSources(
        [...BASE_TRAILS, ...COMMUNITY_TRAILS, ...(homebrew.trails ?? [])],
        enabledSources
      ),
    [enabledSources, homebrew.trails]
  );

  const allPowers = useMemo(
    () =>
      sortPowersCanonically(
        filterByEnabledSources(
          [
            ...BASE_CLASS_POWERS,
            ...BASE_GENERAL_POWERS,
            ...BASE_PARANORMAL_POWERS,
            ...COMMUNITY_POWERS,
            ...(homebrew.powers ?? []),
          ],
          enabledSources
        )
      ),
    [enabledSources, homebrew.powers]
  );

  const allRituals = useMemo(
    () =>
      sortRitualsCanonically(
        filterByEnabledSources(
          [...BASE_RITUALS, ...COMMUNITY_RITUALS, ...homebrew.rituals],
          enabledSources
        )
      ),
    [enabledSources, homebrew.rituals]
  );

  const allItems = useMemo(() => {
    const filtered = filterByEnabledSources(
      [
        ...BASE_ITEMS,
        ...COMMUNITY_ITEMS,
        ...homebrew.weapons,
        ...homebrew.items,
      ],
      enabledSources
    );
    const nonCursed = filtered.filter((it) => !it.element);
    const withElement = sortByElementThenName(
      filtered.filter((it) => Boolean(it.element))
    );
    return [...nonCursed, ...withElement];
  }, [enabledSources, homebrew.weapons, homebrew.items]);

  const allMods = useMemo(
    () =>
      filterByEnabledSources(
        [
          ...BASE_MODIFICATIONS,
          ...COMMUNITY_MODIFICATIONS,
          ...(homebrew.modifications ?? []),
        ],
        enabledSources
      ),
    [enabledSources, homebrew.modifications]
  );

  const allCurses = useMemo(
    () =>
      sortByElementThenName(
        filterByEnabledSources(
          [...BASE_CURSES, ...COMMUNITY_CURSES, ...(homebrew.curses ?? [])],
          enabledSources
        )
      ),
    [enabledSources, homebrew.curses]
  );

  const allThreats = useMemo(() => {
    const storeIds = new Set(threats.map((t) => t.id));
    const extra = COMMUNITY_THREATS.filter((ct) => !storeIds.has(ct.id));
    return sortThreatsCanonically(
      filterByEnabledSources([...threats, ...extra], enabledSources)
    );
  }, [threats, enabledSources]);

  const groupedThreats = useMemo(
    () => sortBestiaryGroupsCanonically(groupBestiaryThreats(allThreats)),
    [allThreats]
  );

  const navigateToSection = (next: HubSectionId) => {
    setSection(next);
    setSearch("");
  };

  const HUB_CARDS: {
    id: Exclude<HubSectionId, "hub">;
    title: string;
    subtitle: string;
    countLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    iconBoxCls: string;
  }[] = [
      {
        id: "guia",
        title: "Guia do Iniciante",
        subtitle: "O que é NEX, testes de dados, elementos e como jogar",
        countLabel: "4 passos + Glossário",
        icon: Compass,
        iconBoxCls: "border-sky-500/40 bg-sky-500/10 text-sky-300",
      },
      {
        id: "origens",
        title: "Origens",
        subtitle: "O que seu personagem fazia antes de entrar na Ordem",
        countLabel: `${allOrigins.length} origens`,
        icon: Briefcase,
        iconBoxCls: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
      },
      {
        id: "classes",
        title: "Classes & Trilhas",
        subtitle: "Combatente, Especialista, Ocultista e especializações",
        countLabel: `${allClasses.length} classes · ${allTrails.length} trilhas`,
        icon: Shield,
        iconBoxCls: "border-indigo-500/40 bg-indigo-500/10 text-indigo-300",
      },
      {
        id: "poderes",
        title: "Poderes",
        subtitle: "Habilidades de classe, poderes gerais e paranormais",
        countLabel: `${allPowers.length} poderes`,
        icon: Zap,
        iconBoxCls: "border-amber-500/40 bg-amber-500/10 text-amber-300",
      },
      {
        id: "rituais",
        title: "Rituais",
        subtitle: "Magias e manifestações paranormais do 1º ao 4º círculo",
        countLabel: `${allRituals.length} rituais`,
        icon: Flame,
        iconBoxCls: "border-purple-500/40 bg-purple-500/10 text-purple-300",
      },
      {
        id: "equipamentos",
        title: "Equipamentos",
        subtitle: "Armas, proteções, itens táticos, modificações e maldições",
        countLabel: `${allItems.length + allMods.length + allCurses.length} itens`,
        icon: Backpack,
        iconBoxCls: "border-orange-500/40 bg-orange-500/10 text-orange-300",
      },
      {
        id: "bestiario",
        title: "Bestiário",
        subtitle: "Criaturas paranormais, Relíquias e ameaças da Realidade",
        countLabel: `${groupedThreats.length} ameaças`,
        icon: Skull,
        iconBoxCls: "border-rose-500/40 bg-rose-500/10 text-rose-300",
      },
    ];

  // Breadcrumb trail generator
  const breadcrumbs = useMemo(() => {
    const items: { label: string; onClick?: () => void }[] = [
      {
        label: "Compêndio",
        onClick: section !== "hub" ? () => navigateToSection("hub") : undefined,
      },
    ];
    if (section === "hub") return items;

    const currentCard = HUB_CARDS.find((c) => c.id === section);
    if (currentCard) {
      items.push({
        label: currentCard.title,
        onClick: () => {
          setSelectedClassFilter("todas");
          setPowerSubmenu("todos");
          setRitualElementFilter("Todos");
          setEquipSubmenu("todos");
          setBestiaryElementFilter("Todos");
        },
      });
    }

    if (section === "classes" && selectedClassFilter !== "todas") {
      const clsName =
        allClasses.find((c) => c.id === selectedClassFilter)?.name ??
        selectedClassFilter;
      items.push({ label: clsName });
    }
    if (section === "poderes" && powerSubmenu !== "todos") {
      const labels: Record<Exclude<PowerSubmenu, "todos">, string> = {
        classe: "Poderes de Classe",
        geral: "Poderes Gerais",
        paranormal: "Poderes Paranormais",
      };
      items.push({ label: labels[powerSubmenu] });
    }
    if (section === "rituais" && ritualElementFilter !== "Todos") {
      items.push({ label: ritualElementFilter });
    }
    if (section === "equipamentos" && equipSubmenu !== "todos") {
      if (equipSubmenu === "modificacoes") {
        items.push({ label: "Modificações" });
      } else if (equipSubmenu === "maldicoes") {
        items.push({ label: "Maldições" });
      } else {
        items.push({ label: ITEM_CATEGORY_VISUALS[equipSubmenu].label });
      }
    }
    if (section === "bestiario" && bestiaryElementFilter !== "Todos") {
      items.push({ label: bestiaryElementFilter });
    }

    return items;
  }, [
    section,
    selectedClassFilter,
    powerSubmenu,
    ritualElementFilter,
    equipSubmenu,
    bestiaryElementFilter,
    allClasses,
  ]);

  const q = search.trim().toLowerCase();

  // Busca global instantânea no Hub (quando o usuário digita na barra global)
  const hubGlobalResults = useMemo(() => {
    if (section !== "hub" || q.length < 2) return null;
    const origins = allOrigins
      .filter(
        (o) =>
          o.name.toLowerCase().includes(q) ||
          o.powerName.toLowerCase().includes(q)
      )
      .slice(0, 4);
    const powers = allPowers
      .filter((p) => p.name.toLowerCase().includes(q))
      .slice(0, 6);
    const rituals = allRituals
      .filter((r) => r.name.toLowerCase().includes(q))
      .slice(0, 6);
    const items = allItems
      .filter((i) => i.name.toLowerCase().includes(q))
      .slice(0, 6);
    const mods = allMods
      .filter((m) => m.name.toLowerCase().includes(q))
      .slice(0, 4);
    const curses = allCurses
      .filter((c) => c.name.toLowerCase().includes(q))
      .slice(0, 4);
    const threatsMatched = groupedThreats
      .filter((g) => g.displayName.toLowerCase().includes(q))
      .slice(0, 4);
    const total =
      origins.length +
      powers.length +
      rituals.length +
      items.length +
      mods.length +
      curses.length +
      threatsMatched.length;
    return {
      origins,
      powers,
      rituals,
      items,
      mods,
      curses,
      threats: threatsMatched,
      total,
    };
  }, [
    section,
    q,
    allOrigins,
    allPowers,
    allRituals,
    allItems,
    allMods,
    allCurses,
    groupedThreats,
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      {/* Top Bar: Breadcrumbs + ← Voltar + Fontes */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {section !== "hub" && (
            <Button
              variant="outline"
              size="xs"
              onClick={() => navigateToSection("hub")}
              className="mr-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Voltar ao Hub</span>
            </Button>
          )}

          {/* Breadcrumb Trail */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs"
          >
            {breadcrumbs.map((crumb, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <React.Fragment key={`${crumb.label}-${idx}`}>
                  {idx > 0 && (
                    <ChevronRight className="h-3.5 w-3.5 text-zinc-600" />
                  )}
                  {crumb.onClick && !isLast ? (
                    <button
                      type="button"
                      onClick={crumb.onClick}
                      className="text-zinc-400 hover:text-white transition-colors font-medium"
                    >
                      {crumb.label}
                    </button>
                  ) : (
                    <span
                      className={cn(
                        "font-semibold",
                        isLast ? "text-zinc-100" : "text-zinc-400"
                      )}
                    >
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 min-w-[180px] sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <Input
              ref={globalSearchRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                section === "hub"
                  ? "Busca global no Compêndio..."
                  : "Filtrar nesta seção..."
              }
              aria-label="Buscar no Compêndio"
              className="h-8 pl-8 pr-12 text-xs"
            />
            {search ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Limpar busca"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-[2px] p-0.5 text-zinc-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : (
              <kbd className="pointer-events-none hidden sm:inline-flex absolute right-2 top-1/2 -translate-y-1/2 items-center rounded-[2px] border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                /
              </kbd>
            )}
          </div>

          {(section === "origens" ||
            section === "poderes" ||
            section === "equipamentos") && (
            <div
              className="inline-flex items-center rounded-[3px] border border-white/15 bg-[#121218] p-0.5"
              role="group"
              aria-label="Modo de exibição"
            >
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Exibir em grade"
                aria-pressed={viewMode === "grid"}
                className={cn(
                  "rounded-[2px] p-1.5 transition-colors",
                  viewMode === "grid"
                    ? "bg-[#1B1B21] text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                aria-label="Exibir em lista compacta"
                aria-pressed={viewMode === "list"}
                className={cn(
                  "rounded-[2px] p-1.5 transition-colors",
                  viewMode === "list"
                    ? "bg-[#1B1B21] text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {section === "bestiario" && (
            <Link href="/ameacas">
              <Button variant="outline" size="xs">
                <Skull className="h-3.5 w-3.5 text-rose-400" /> Gerenciador de
                Ameaças & Relíquias
              </Button>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setShowSourcesPanel((v) => !v)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-[3px] border px-2.5 py-1.5 text-xs font-medium transition-colors",
              showSourcesPanel
                ? "border-white bg-[#16161C] text-white"
                : "border-white/15 bg-[#121218] text-zinc-300 hover:text-white"
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Fontes</span>
          </button>
        </div>
      </div>

      {showSourcesPanel && (
        <Card className="p-4">
          <SourceToggleGroup
            compact
            enabled={enabledSources}
            onToggle={(src) =>
              setEnabledSources((prev) => toggleSourceList(prev, src))
            }
            onSetCommunity={(on) =>
              setEnabledSources((prev) => setCommunityList(prev, on))
            }
          />
        </Card>
      )}

      {/* =====================================================================
          NÍVEL 1: HUB PRINCIPAL (7 CARDS GRANDES CLICÁVEIS)
         ===================================================================== */}
      {section === "hub" && (
        <div className="space-y-6">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
              <BookOpen className="h-3.5 w-3.5" /> Biblioteca Visual · Ordem
              Paranormal RPG
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-50">
              <SigilText text="Compêndio V.E.R.A." />
            </h1>
            <p className="text-sm text-zinc-400 max-w-2xl">
              Explore todas as regras, origens, classes, poderes, rituais,
              equipamentos e criaturas organizados passo a passo. Pressione{" "}
              <kbd className="rounded-[2px] border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[11px] text-zinc-200">
                /
              </kbd>{" "}
              para buscar em todo o acervo.
            </p>
          </div>

          {hubGlobalResults && (
            <Card className="p-4 space-y-3 vera-tab-enter">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
                <span className="font-mono text-xs text-zinc-300">
                  Resultados para &ldquo;{search}&rdquo; ({hubGlobalResults.total})
                </span>
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="text-xs text-zinc-400 hover:text-white underline"
                >
                  Limpar
                </button>
              </div>
              {hubGlobalResults.total === 0 ? (
                <EmptyState
                  icon={<Search className="h-5 w-5" />}
                  title={`Nenhum registro encontrado para "${search}"`}
                  description="Tente outro termo ou habilite mais livros em Fontes."
                  action={
                    <Button size="xs" variant="outline" onClick={() => setSearch("")}>
                      Limpar busca
                    </Button>
                  }
                />
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {hubGlobalResults.origins.map((o) => (
                    <button
                      key={`g-orig-${o.id}`}
                      type="button"
                      onClick={() => setDetailOrigin(o)}
                      className="inline-flex items-center gap-1.5 rounded-[3px] border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs text-zinc-100 hover:border-emerald-400"
                    >
                      <span className="font-mono text-[10px] uppercase text-emerald-300">Origem</span>
                      <span>{o.name}</span>
                    </button>
                  ))}
                  {hubGlobalResults.powers.map((p) => (
                    <button
                      key={`g-pow-${p.id}`}
                      type="button"
                      onClick={() => setDetailPower(p)}
                      className="inline-flex items-center gap-1.5 rounded-[3px] border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs text-zinc-100 hover:border-amber-400"
                    >
                      <span className="font-mono text-[10px] uppercase text-amber-300">Poder</span>
                      <span>{p.name}</span>
                    </button>
                  ))}
                  {hubGlobalResults.rituals.map((r) => (
                    <button
                      key={`g-rit-${r.id}`}
                      type="button"
                      onClick={() => setDetailRitual(r)}
                      className="inline-flex items-center gap-1.5 rounded-[3px] border border-purple-500/30 bg-purple-500/10 px-2.5 py-1 text-xs text-zinc-100 hover:border-purple-400"
                    >
                      <span className="font-mono text-[10px] uppercase text-purple-300">Ritual</span>
                      <span>{r.name}</span>
                    </button>
                  ))}
                  {hubGlobalResults.items.map((it) => (
                    <button
                      key={`g-item-${it.id}`}
                      type="button"
                      onClick={() => setDetailItem(it)}
                      className="inline-flex items-center gap-1.5 rounded-[3px] border border-orange-500/30 bg-orange-500/10 px-2.5 py-1 text-xs text-zinc-100 hover:border-orange-400"
                    >
                      <span className="font-mono text-[10px] uppercase text-orange-300">Item</span>
                      <span>{it.name}</span>
                    </button>
                  ))}
                  {hubGlobalResults.mods.map((m) => (
                    <button
                      key={`g-mod-${m.id}`}
                      type="button"
                      onClick={() => setDetailMod(m)}
                      className="inline-flex items-center gap-1.5 rounded-[3px] border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-xs text-zinc-100 hover:border-cyan-400"
                    >
                      <span className="font-mono text-[10px] uppercase text-cyan-300">Mod</span>
                      <span>{m.name}</span>
                    </button>
                  ))}
                  {hubGlobalResults.curses.map((c) => (
                    <button
                      key={`g-curse-${c.id}`}
                      type="button"
                      onClick={() => setDetailCurse(c)}
                      className="inline-flex items-center gap-1.5 rounded-[3px] border border-purple-500/30 bg-purple-500/10 px-2.5 py-1 text-xs text-zinc-100 hover:border-purple-400"
                    >
                      <span className="font-mono text-[10px] uppercase text-purple-300">Maldição</span>
                      <span>{c.name}</span>
                    </button>
                  ))}
                  {hubGlobalResults.threats.map((g) => (
                    <button
                      key={`g-thr-${g.baseThreat.id}`}
                      type="button"
                      onClick={() => {
                        setDetailThreatGroup(g);
                        setDetailThreat(g.baseThreat);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-[3px] border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs text-zinc-100 hover:border-rose-400"
                    >
                      <span className="font-mono text-[10px] uppercase text-rose-300">Ameaça</span>
                      <span>{g.displayName}</span>
                    </button>
                  ))}
                </div>
              )}
            </Card>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {HUB_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => navigateToSection(card.id)}
                  className="group text-left"
                >
                  <Card className="relative h-full overflow-hidden p-5 flex flex-col justify-between gap-4 transition-all duration-150 hover:border-white/30 hover:bg-[#14141C] hover:-translate-y-0.5">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div
                          className={cn(
                            "relative flex h-12 w-12 items-center justify-center rounded-xl border transition-transform group-hover:scale-105",
                            card.iconBoxCls
                          )}
                        >
                          <Icon className="h-6 w-6" />
                          {card.id === "guia" && <GeneralSymbol name="outro-lado" className="absolute -right-1 -top-1 h-7 w-7 opacity-50" />}
                          {card.id === "poderes" && <GeneralSymbol name="transcendencia" className="absolute -right-1 -top-1 h-7 w-7 opacity-50" />}
                        </div>
                        <ArrowUpRight className="h-4 w-4 text-zinc-500 group-hover:text-white transition-colors" />
                      </div>

                      <div className="space-y-1">
                        <h2 className="font-display text-lg font-bold text-zinc-100 group-hover:text-white">
                          {card.title}
                        </h2>
                        <p className="text-xs leading-relaxed text-zinc-400">
                          {card.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-3">
                      <span className="font-mono text-[11px] font-semibold text-zinc-300">
                        {card.countLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400 group-hover:text-zinc-100">
                        Explorar <ChevronRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Card>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          SEÇÃO 1: GUIA DO INICIANTE
         ===================================================================== */}
      {section === "guia" && (
        <div className="space-y-5">
          <div>
            <h1 className="font-display text-2xl font-bold text-zinc-100">
              Guia do Iniciante
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Tudo o que você precisa saber para criar seu agente e jogar sua
              primeira sessão sem complicação.
            </p>
          </div>
          <BeginnerGuideContent />
        </div>
      )}

      {/* =====================================================================
          SEÇÃO 2: ORIGENS
         ===================================================================== */}
      {section === "origens" && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold text-zinc-100">
                Origens ({allOrigins.length})
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                Sua profissão ou passado antes de conhecer o Outro Lado. Cada
                origem concede <strong>2 perícias treinadas</strong> e{" "}
                <strong>1 poder exclusivo</strong>.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar origem, perícia ou poder..."
                className="pl-9 text-xs"
              />
            </div>
          </div>

          <div
            className={cn(
              viewMode === "list"
                ? "grid grid-cols-1 gap-2"
                : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5"
            )}
          >
            {allOrigins
              .filter((o) => {
                if (!q) return true;
                return (
                  o.name.toLowerCase().includes(q) ||
                  o.powerName.toLowerCase().includes(q) ||
                  o.powerDescription.toLowerCase().includes(q)
                );
              })
              .map((origin) => {
                const skillsText = (
                  origin.trainedSkillNotes &&
                    origin.trainedSkillNotes.length > 0
                    ? origin.trainedSkillNotes
                    : origin.trainedSkills.map(
                      (k) => SKILLS_BY_KEY[k]?.name ?? k
                    )
                ).join(" · ");

                return (
                  <button
                    key={origin.id}
                    type="button"
                    onClick={() => setDetailOrigin(origin)}
                    className="group text-left"
                  >
                    <Card className="h-full p-4 space-y-3 transition-all hover:border-white/30 hover:bg-[#14141C]">
                      <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/10 text-emerald-300">
                          <Briefcase className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display text-sm font-bold text-zinc-100 truncate group-hover:text-white">
                              {origin.name}
                            </h3>
                            <SourceBadge source={origin.source} />
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            <Badge variant="success" className="text-[10px]">
                              {skillsText}
                            </Badge>
                            <Badge variant="default" className="text-[10px]">
                              {origin.powerName}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                        {origin.powerDescription}
                      </p>
                    </Card>
                  </button>
                );
              })}
          </div>
        </div>
      )}

      {/* =====================================================================
          SEÇÃO 3: CLASSES & TRILHAS (SUBMENU DE CLASSES)
         ===================================================================== */}
      {section === "classes" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold text-zinc-100">
                Classes & Trilhas
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                Escolha uma classe abaixo para filtrar suas trilhas de
                especialização (liberadas em{" "}
                <TermTooltip term="NEX" label="NEX 10%" />
                ).
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar trilha ou habilidade..."
                className="pl-9 text-xs"
              />
            </div>
          </div>

          {/* Submenu Visual de Classes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {allClasses.map((cls) => {
              const vis = CLASS_VISUALS[cls.id] ?? CLASS_VISUALS.combatente;
              const Icon = vis.icon;
              const active = selectedClassFilter === cls.id;
              const trailCount = allTrails.filter(
                (t) => t.classId === cls.id
              ).length;

              return (
                <div
                  key={cls.id}
                  className={cn(
                    "rounded-lg border p-4 space-y-3 transition-all",
                    active
                      ? "border-white bg-[#181822]"
                      : "border-white/10 bg-zinc-950/80 hover:border-white/25"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedClassFilter(active ? "todas" : cls.id)
                      }
                      className="flex items-center gap-3 text-left min-w-0 flex-1"
                    >
                      <div
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border",
                          vis.iconBoxCls
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-bold text-zinc-100">
                          {cls.name}
                        </h3>
                        <p className="text-[11px] text-zinc-400 truncate">
                          {vis.roleTag}
                        </p>
                      </div>
                    </button>
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => setDetailClass(cls)}
                    >
                      Detalhes
                    </Button>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px]">
                    <span className="font-mono text-zinc-400">
                      PV {cls.initialPv} · PE {cls.initialPe} · SAN{" "}
                      {cls.initialSan}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedClassFilter(active ? "todas" : cls.id)
                      }
                      className={cn(
                        "font-mono text-[11px] font-semibold",
                        active
                          ? "text-white underline"
                          : "text-zinc-300 hover:text-white"
                      )}
                    >
                      {active
                        ? "Mostrando trilhas ✓"
                        : `Ver ${trailCount} trilhas →`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Lista de Trilhas */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h2 className="font-display text-sm font-bold text-zinc-100">
                Trilhas de Especialização{" "}
                {selectedClassFilter !== "todas"
                  ? `— ${allClasses.find((c) => c.id === selectedClassFilter)?.name
                  }`
                  : `(${allTrails.length})`}
              </h2>
              {selectedClassFilter !== "todas" && (
                <button
                  type="button"
                  onClick={() => setSelectedClassFilter("todas")}
                  className="text-xs text-zinc-400 hover:text-white underline"
                >
                  Mostrar todas as classes
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {allTrails
                .filter((t) => {
                  if (
                    selectedClassFilter !== "todas" &&
                    t.classId !== selectedClassFilter
                  )
                    return false;
                  if (!q) return true;
                  return (
                    t.name.toLowerCase().includes(q) ||
                    t.description.toLowerCase().includes(q) ||
                    t.abilitiesByNex.some(
                      (a) =>
                        a.name.toLowerCase().includes(q) ||
                        a.description.toLowerCase().includes(q)
                    )
                  );
                })
                .map((trail) => {
                  const clsVis =
                    CLASS_VISUALS[trail.classId] ?? CLASS_VISUALS.combatente;
                  const Icon = clsVis.icon;
                  const clsName =
                    allClasses.find((c) => c.id === trail.classId)?.name ??
                    trail.classId;

                  return (
                    <button
                      key={trail.id}
                      type="button"
                      onClick={() => setDetailTrail(trail)}
                      className="group text-left"
                    >
                      <Card className="h-full p-4 space-y-3 transition-all hover:border-white/30 hover:bg-[#14141C]">
                        <div className="flex items-start gap-3">
                          <div
                            className={cn(
                              "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border",
                              clsVis.iconBoxCls
                            )}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-display text-sm font-bold text-zinc-100 truncate group-hover:text-white">
                                {trail.name}
                              </h3>
                              <SourceBadge source={trail.source} />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              <Badge variant="default" className="text-[10px]">
                                {clsName}
                              </Badge>
                              <Badge variant="outline" className="text-[10px]">
                                {trail.abilitiesByNex.length} marcos
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                          {trail.description}
                        </p>
                      </Card>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          SEÇÃO 4: PODERES (SUBMENU VISUAL: CLASSE / GERAIS / PARANORMAIS)
         ===================================================================== */}
      {section === "poderes" && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold text-zinc-100">
                Poderes ({allPowers.length})
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                Habilidades escolhidas a cada 15% de{" "}
                <TermTooltip term="NEX" label="NEX" /> (15%, 30%, 45%, 60%, 75%,
                90%).
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar poder ou pré-requisito..."
                className="pl-9 text-xs"
              />
            </div>
          </div>

          {/* Submenu Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {(
              [
                {
                  id: "todos" as const,
                  label: "Todos os Poderes",
                  count: allPowers.length,
                  icon: Zap,
                  box: "border-zinc-400/35 bg-zinc-400/10 text-zinc-200",
                },
                {
                  id: "classe" as const,
                  label: "Poderes de Classe",
                  count: allPowers.filter((p) => p.category === "classe")
                    .length,
                  icon: Shield,
                  box: "border-sky-500/35 bg-sky-500/10 text-sky-300",
                },
                {
                  id: "geral" as const,
                  label: "Poderes Gerais",
                  count: allPowers.filter((p) => p.category === "geral").length,
                  icon: Compass,
                  box: "border-emerald-500/35 bg-emerald-500/10 text-emerald-300",
                },
                {
                  id: "paranormal" as const,
                  label: "Poderes Paranormais",
                  count: allPowers.filter((p) => p.category === "paranormal")
                    .length,
                  icon: Sparkles,
                  box: "border-purple-500/35 bg-purple-500/10 text-purple-300",
                },
              ] as const
            ).map((sub) => {
              const Icon = sub.icon;
              const active = powerSubmenu === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setPowerSubmenu(sub.id)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg border p-3 text-left transition-all",
                    active
                      ? "border-white bg-[#181822]"
                      : "border-white/10 bg-zinc-950/80 hover:border-white/25"
                  )}
                >
                  <div
                    className={cn(
                      "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                      sub.box
                    )}
                  >
                    {sub.id === "paranormal" && <GeneralSymbol name="transcendencia" className="pointer-events-none absolute h-8 w-8 opacity-35" />}
                    <Icon className="relative h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-zinc-100 truncate">
                      {sub.label}
                    </div>
                    <div className="font-mono text-[10px] text-zinc-400">
                      {sub.count} opções
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {powerSubmenu === "paranormal" && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                ["Todos", "Sangue", "Morte", "Conhecimento", "Energia"] as const
              ).map((el) => (
                <button
                  key={el}
                  type="button"
                  onClick={() => setPowerElementFilter(el)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                    powerElementFilter === el
                      ? "border-white bg-[#181822] text-white"
                      : "border-white/10 bg-zinc-950 text-zinc-400 hover:text-zinc-200"
                  )}
                >
                  {el}
                </button>
              ))}
            </div>
          )}

          <div
            className={cn(
              viewMode === "list"
                ? "grid grid-cols-1 gap-2"
                : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5"
            )}
          >
            {allPowers
              .filter((p) => {
                if (powerSubmenu !== "todos" && p.category !== powerSubmenu)
                  return false;
                if (
                  powerSubmenu === "paranormal" &&
                  powerElementFilter !== "Todos" &&
                  p.element !== powerElementFilter
                )
                  return false;
                if (!q) return true;
                return (
                  p.name.toLowerCase().includes(q) ||
                  p.description.toLowerCase().includes(q)
                );
              })
              .map((power) => {
                const elVis = power.element
                  ? ELEMENT_VISUALS[power.element]
                  : null;
                const clsVis = power.classId
                  ? CLASS_VISUALS[power.classId]
                  : null;
                const Icon = elVis?.icon ?? clsVis?.icon ?? Zap;
                const iconBoxCls =
                  elVis?.iconBoxCls ??
                  clsVis?.iconBoxCls ??
                  "border-amber-500/35 bg-amber-500/10 text-amber-300";

                return (
                  <button
                    key={power.id}
                    type="button"
                    onClick={() => setDetailPower(power)}
                    className="group text-left"
                  >
                    <Card className="h-full p-4 space-y-3 transition-all hover:border-white/30 hover:bg-[#14141C]">
                      <div className="flex items-start gap-3">
                        <div
                          className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border",
                            iconBoxCls
                          )}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display text-sm font-bold text-zinc-100 truncate group-hover:text-white">
                              {power.name}
                            </h3>
                            <SourceBadge source={power.source} />
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 mt-1">
                            {power.element ? (
                              <span
                                className={cn(
                                  "rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase",
                                  elVis?.badgeCls
                                )}
                              >
                                {power.element}
                              </span>
                            ) : (
                              <Badge variant="default" className="text-[10px]">
                                {power.classId ?? "Geral"}
                              </Badge>
                            )}
                            <Badge variant="outline" className="text-[10px]">
                              {(power.peCost ?? 0) > 0
                                ? `${power.peCost} PE`
                                : "Passiva"}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                        {power.description}
                      </p>
                    </Card>
                  </button>
                );
              })}
          </div>
        </div>
      )}

      {section === "rituais" && (
        <CompendiumRitualsSection
          allRituals={allRituals}
          search={search}
          onSearchChange={setSearch}
          elementFilter={ritualElementFilter}
          onElementFilterChange={setRitualElementFilter}
          circleFilter={ritualCircleFilter}
          onCircleFilterChange={setRitualCircleFilter}
          onSelectRitual={setDetailRitual}
        />
      )}

      {/* =====================================================================
          SEÇÃO 6: EQUIPAMENTOS (SUBMENU VISUAL EM CARDS COM ÍCONES)
         ===================================================================== */}
      {section === "equipamentos" && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold text-zinc-100">
                Equipamentos & Arsenal
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                Armas, proteções, itens operacionais, paranormais, amaldiçoados,
                modificações e maldições classificados por{" "}
                <TermTooltip term="Categoria" label="Categoria (0 a IV)" />.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar arma, item ou modificação..."
                className="pl-9 text-xs"
              />
            </div>
          </div>

          {/* Submenu de Categorias de Equipamentos com Ícones */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            <button
              type="button"
              onClick={() => setEquipSubmenu("todos")}
              className={cn(
                "flex items-center gap-2 rounded-lg border p-2.5 text-left transition-all",
                equipSubmenu === "todos"
                  ? "border-white bg-[#181822]"
                  : "border-white/10 bg-zinc-950/80 hover:border-white/25"
              )}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/5 text-zinc-200">
                <Backpack className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-zinc-100">Todos</div>
                <div className="font-mono text-[10px] text-zinc-400">
                  {allItems.length} itens
                </div>
              </div>
            </button>

            {ITEM_CATEGORY_META.map((cat) => {
              const vis = ITEM_CATEGORY_VISUALS[cat.key];
              const Icon = vis.icon;
              const active = equipSubmenu === cat.key;
              const count = allItems.filter(
                (i) => normalizeItemCategoryType(i) === cat.key
              ).length;

              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() =>
                    setEquipSubmenu(active ? "todos" : cat.key)
                  }
                  className={cn(
                    "flex items-center gap-2 rounded-lg border p-2.5 text-left transition-all",
                    active
                      ? "border-white bg-[#181822]"
                      : "border-white/10 bg-zinc-950/80 hover:border-white/25"
                  )}
                >
                  <div
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-md border",
                      vis.iconBoxCls
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-zinc-100 truncate">
                      {cat.shortLabel}
                    </div>
                    <div className="font-mono text-[10px] text-zinc-400">
                      {count}
                    </div>
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() =>
                setEquipSubmenu(
                  equipSubmenu === "modificacoes" ? "todos" : "modificacoes"
                )
              }
              className={cn(
                "flex items-center gap-2 rounded-lg border p-2.5 text-left transition-all",
                equipSubmenu === "modificacoes"
                  ? "border-white bg-[#181822]"
                  : "border-white/10 bg-zinc-950/80 hover:border-white/25"
              )}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-cyan-500/35 bg-cyan-500/10 text-cyan-300">
                <Wrench className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-zinc-100 truncate">
                  Modificações
                </div>
                <div className="font-mono text-[10px] text-zinc-400">
                  {allMods.length}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() =>
                setEquipSubmenu(
                  equipSubmenu === "maldicoes" ? "todos" : "maldicoes"
                )
              }
              className={cn(
                "flex items-center gap-2 rounded-lg border p-2.5 text-left transition-all",
                equipSubmenu === "maldicoes"
                  ? "border-white bg-[#181822]"
                  : "border-white/10 bg-zinc-950/80 hover:border-white/25"
              )}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-purple-500/35 bg-purple-500/10 text-purple-300">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-zinc-100 truncate">
                  Maldições
                </div>
                <div className="font-mono text-[10px] text-zinc-400">
                  {allCurses.length}
                </div>
              </div>
            </button>
          </div>

          {equipSubmenu === "modificacoes" ? (
            (() => {
              const matchedMods = allMods.filter(
                (m) =>
                  !q ||
                  m.name.toLowerCase().includes(q) ||
                  m.appliesTo.toLowerCase().includes(q) ||
                  m.description.toLowerCase().includes(q)
              );
              const groupedMods = groupModificationsByCategory(matchedMods);

              if (groupedMods.length === 0) {
                return (
                  <Card className="p-8 text-center border-dashed text-xs text-zinc-400">
                    Nenhuma modificação encontrada para &ldquo;{search}&rdquo;.
                  </Card>
                );
              }

              return (
                <div className="space-y-6">
                  {groupedMods.map((group) => (
                    <div key={group.key} className="space-y-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-2">
                        <div className="flex items-center gap-2">
                          <h2 className="font-display text-sm font-bold text-zinc-100">
                            {group.label}
                          </h2>
                          <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300 tabular-nums">
                            {group.mods.length}
                          </span>
                        </div>
                        <span className="text-[11px] text-zinc-400">
                          {group.description}
                        </span>
                      </div>
                      <div
                        className={cn(
                          viewMode === "list"
                            ? "grid grid-cols-1 gap-2"
                            : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5"
                        )}
                      >
                        {group.mods.map((mod) => (
                          <button
                            key={mod.id}
                            type="button"
                            onClick={() => setDetailMod(mod)}
                            className="group text-left"
                          >
                            <Card className="h-full p-4 space-y-3 transition-all hover:border-white/30 hover:bg-[#14141C]">
                              <div className="flex items-start gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-500/35 bg-cyan-500/10 text-cyan-300">
                                  <Wrench className="h-5 w-5" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <h3 className="font-display text-sm font-bold text-zinc-100 truncate">
                                      {mod.name}
                                    </h3>
                                    <SourceBadge source={mod.source} />
                                  </div>
                                  <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                    <Badge variant="default" className="text-[10px]">
                                      {mod.appliesTo}
                                    </Badge>
                                    <Badge variant="outline" className="text-[10px]">
                                      +{mod.categoryIncrease} Cat.
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                              <p className="text-xs text-zinc-400 line-clamp-2">
                                {mod.description}
                              </p>
                            </Card>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()
          ) : equipSubmenu === "maldicoes" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {allCurses
                .filter(
                  (c) =>
                    !q ||
                    c.name.toLowerCase().includes(q) ||
                    c.description.toLowerCase().includes(q)
                )
                .map((curse) => {
                  const vis = ELEMENT_VISUALS[curse.element];
                  const Icon = vis.icon;
                  return (
                    <button
                      key={curse.id}
                      type="button"
                      onClick={() => setDetailCurse(curse)}
                      className="group text-left"
                    >
                      <Card
                        className={cn(
                          "h-full p-4 space-y-3 transition-all hover:border-white/30 hover:bg-[#14141C]",
                          vis.cardBorderCls
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={cn(
                              "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border",
                              vis.iconBoxCls
                            )}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-display text-sm font-bold text-zinc-100 truncate">
                                {curse.name}
                              </h3>
                              <SourceBadge source={curse.source} />
                            </div>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span
                                className={cn(
                                  "rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase",
                                  vis.badgeCls
                                )}
                              >
                                {curse.element}
                              </span>
                              <Badge variant="outline" className="text-[10px]">
                                {curse.appliesTo}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-zinc-400 line-clamp-2">
                          {curse.description}
                        </p>
                      </Card>
                    </button>
                  );
                })}
            </div>
          ) : (
            <div
              className={cn(
                viewMode === "list"
                  ? "grid grid-cols-1 gap-2"
                  : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5"
              )}
            >
              {allItems
                .filter((it) => {
                  const catKey = normalizeItemCategoryType(it);
                  if (equipSubmenu !== "todos" && catKey !== equipSubmenu)
                    return false;
                  if (!q) return true;
                  return (
                    it.name.toLowerCase().includes(q) ||
                    it.description.toLowerCase().includes(q)
                  );
                })
                .map((item) => {
                  const catKey = normalizeItemCategoryType(item);
                  const catVis = ITEM_CATEGORY_VISUALS[catKey];
                  const ItemIcon = getItemVisualIcon(item);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setDetailItem(item)}
                      className="group text-left"
                    >
                      <Card className="h-full p-4 space-y-3 transition-all hover:border-white/30 hover:bg-[#14141C]">
                        <div className="flex items-start gap-3">
                          <div
                            className={cn(
                              "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border",
                              catVis.iconBoxCls
                            )}
                          >
                            <ItemIcon className="h-5 w-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-display text-sm font-bold text-zinc-100 truncate group-hover:text-white">
                                {item.name}
                              </h3>
                              <SourceBadge source={item.source} />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                              <Badge variant="default" className="text-[10px]">
                                Cat. {ROMAN_CAT[item.category]} · {item.spaces}{" "}
                                esp.
                              </Badge>
                              {item.damageFormula && (
                                <Badge variant="danger" className="text-[10px]">
                                  {item.damageFormula} ({item.threatRange ?? 20}
                                  /x{item.critMultiplier ?? 2})
                                </Badge>
                              )}
                              {item.defenseBonus ? (
                                <Badge
                                  variant="success"
                                  className="text-[10px]"
                                >
                                  +{item.defenseBonus} Def
                                </Badge>
                              ) : null}
                              {item.creatureOrigin && (
                                <Badge variant="outline" className="text-[10px]">
                                  Recompensa de: {item.creatureOrigin}
                                </Badge>
                              )}
                              {item.rarity && <Badge variant="outline" className="text-[10px]">{item.rarity}</Badge>}
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      </Card>
                    </button>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {section === "bestiario" && (
        <CompendiumBestiarySection
          groupedThreats={groupedThreats}
          search={search}
          onSearchChange={setSearch}
          elementFilter={bestiaryElementFilter}
          onElementFilterChange={setBestiaryElementFilter}
          onOpenCreature={(group, initialThreat) => {
            setDetailThreatGroup(group);
            setDetailThreat(initialThreat);
          }}
          onOpenAssetsPopup={setAssetsPopupTarget}
        />
      )}

      <CompendiumDetailModals
        allClasses={allClasses}
        detailOrigin={detailOrigin}
        onCloseOrigin={() => setDetailOrigin(null)}
        detailClass={detailClass}
        onCloseClass={() => setDetailClass(null)}
        detailTrail={detailTrail}
        onCloseTrail={() => setDetailTrail(null)}
        detailPower={detailPower}
        onClosePower={() => setDetailPower(null)}
        detailRitual={detailRitual}
        onCloseRitual={() => setDetailRitual(null)}
        detailItem={detailItem}
        onCloseItem={() => setDetailItem(null)}
        detailMod={detailMod}
        onCloseMod={() => setDetailMod(null)}
        detailCurse={detailCurse}
        onCloseCurse={() => setDetailCurse(null)}
      />

      {/* Modal: Criatura do Bestiário (estilo C.R.I.S. em abas) */}
      <CreatureDetailModal
        threat={detailThreat}
        group={detailThreatGroup}
        onClose={() => {
          setDetailThreat(null);
          setDetailThreatGroup(null);
        }}
        onSelectForm={(formId) => {
          const found = detailThreatGroup?.forms.find(
            (f) => f.threat.id === formId
          );
          if (found) setDetailThreat(found.threat);
        }}
        onOpenLightbox={(src) => setLightboxImage(src)}
      />

      {/* Pop-up de Versões / Tokens PNG a partir do card do Bestiário (z-[110]) */}
      <CreatureAssetsPopup
        open={Boolean(assetsPopupTarget)}
        onClose={() => setAssetsPopupTarget(null)}
        creatureName={assetsPopupTarget?.displayName ?? ""}
        baseVd={assetsPopupTarget?.baseThreat.vd}
        tokens={
          assetsPopupTarget ? buildGroupTokenGallery(assetsPopupTarget) : []
        }
      />

      <Modal open={Boolean(lightboxImage)} onClose={() => setLightboxImage(null)} title="Arte da criatura" maxWidth="max-w-5xl">
        {lightboxImage && <img src={lightboxImage} alt="Arte ampliada da criatura" className="max-h-[80vh] w-full object-contain" />}
      </Modal>
    </div>
  );
}
