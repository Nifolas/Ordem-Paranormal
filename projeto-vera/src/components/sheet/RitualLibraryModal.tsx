"use client";

import React, { useDeferredValue, useEffect, useMemo, useState } from "react";
import { sortRitualsCanonically } from "@/lib/element-order";
import {
  ArrowLeft,
  Check,
  Clock,
  Crosshair,
  Hourglass,
  Plus,
  Search,
  Shield,
  SlidersHorizontal,
  Target,
  Trash2,
} from "lucide-react";
import type {
  Agent,
  AgentRitual,
  ContentSource,
  ParanormalElement,
  RitualVersion,
} from "@/types/ordem";
import {
  calculateRitualPeCost,
  RITUAL_CIRCLE_BASE_PE,
} from "@/lib/ordem-rules";
import {
  COMMUNITY_SOURCES,
  OFFICIAL_SOURCES,
  SOURCE_LABELS,
} from "@/lib/sources";
import {
  hasSuperiorForm,
  resolveSuperiorInfo,
  SUPERIOR_REQUIREMENT_TEXT,
} from "@/data/supplements/rituaisSuperiores";
import {
  SourceBadge,
  SourceToggleGroup,
  setCommunityList,
  toggleSourceList,
} from "@/components/SourceToggles";
import {
  ElementWatermark,
  GeneralSymbol,
  ThemedRitualSymbol,
} from "@/components/ui/ElementSymbol";
import { ELEMENT_VISUALS } from "@/lib/ui-icons";
import { cn, ELEMENT_STYLES } from "@/lib/utils";
import {
  Badge,
  Button,
  Input,
  Modal,
  Select,
} from "@/components/ui/primitives";

const ELEMENT_FILTERS: readonly ParanormalElement[] = [
  "Sangue",
  "Morte",
  "Conhecimento",
  "Energia",
  "Medo",
] as const;

const ELEMENT_RADIAL_GLOW: Record<ParanormalElement, string> = {
  Sangue:
    "radial-gradient(circle at 50% 45%, rgba(220, 38, 38, 0.24), transparent 72%)",
  Morte:
    "radial-gradient(circle at 50% 45%, rgba(161, 161, 170, 0.22), transparent 72%)",
  Conhecimento:
    "radial-gradient(circle at 50% 45%, rgba(234, 179, 8, 0.22), transparent 72%)",
  Energia:
    "radial-gradient(circle at 50% 45%, rgba(147, 51, 234, 0.24), transparent 72%)",
  Medo:
    "radial-gradient(circle at 50% 45%, rgba(226, 232, 240, 0.20), transparent 72%)",
  Variável:
    "radial-gradient(circle at 50% 45%, rgba(6, 182, 212, 0.22), transparent 72%)",
  Realidade:
    "radial-gradient(circle at 50% 45%, rgba(16, 185, 129, 0.20), transparent 72%)",
};

const ELEMENT_HOVER_BORDER: Record<ParanormalElement, string> = {
  Sangue: "hover:border-red-500/60",
  Morte: "hover:border-zinc-400/60",
  Conhecimento: "hover:border-amber-400/60",
  Energia: "hover:border-purple-500/60",
  Medo: "hover:border-slate-200/70",
  Variável: "hover:border-cyan-400/60",
  Realidade: "hover:border-emerald-500/60",
};

/**
 * Card visual limpo para grade de 3 colunas de rituais:
 * - Área superior h-40 com gradiente radial na cor do elemento e símbolo grande centralizado
 * - Cantos discretos: elemento (esq) e selo ✓ Aprendido (dir, se já conhecido)
 * - Rodapé com APENAS 2 linhas centralizadas: Nome do Ritual + Círculo & PE
 * - Sem descrição e sem botão "+ Aprender" na grade.
 */
const RITUAL_BATCH_SIZE = 36;

export const RitualVisualCard = React.memo(function RitualVisualCard({
  ritual,
  alreadyKnown = false,
  onClick,
}: {
  ritual: AgentRitual;
  alreadyKnown?: boolean;
  onClick: () => void;
}) {
  const st = ELEMENT_STYLES[ritual.element] ?? ELEMENT_STYLES.Variável;
  const hoverBorder =
    ELEMENT_HOVER_BORDER[ritual.element] ?? "hover:border-[#3E3E4B]";
  const peCost = ritual.peCost ?? RITUAL_CIRCLE_BASE_PE[ritual.circle];

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-[3px] border border-[#292932] bg-[#141418] text-left transition-colors hover:bg-[#191920] focus:outline-none touch-manipulation vera-list-row",
        hoverBorder
      )}
    >
      {/* Área superior/central: Símbolo em destaque sobre marca d'água colorida do elemento */}
      <div className="relative flex h-32 sm:h-40 w-full items-center justify-center overflow-hidden bg-[#0D0D10] px-4 pt-6 pb-3">
        <ElementWatermark
          element={ritual.element}
          className="absolute inset-0 m-auto h-28 w-28 sm:h-32 sm:w-32 opacity-[0.12]"
        />

        {/* Canto superior esquerdo: etiqueta retangular discreta do elemento */}
        <span
          className={cn(
            "absolute top-2 left-2 sm:top-2.5 sm:left-2.5 z-10 inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
            st.badge
          )}
        >
          {ritual.element}
        </span>

        {/* Canto superior direito: selo ✓ Aprendido (somente se já conhecido) */}
        {alreadyKnown && (
          <span className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 z-10 inline-flex items-center gap-1 rounded-[2px] border border-emerald-700/60 bg-emerald-950/70 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
            <Check className="h-3 w-3" strokeWidth={1.5} /> Aprendido
          </span>
        )}

        <ThemedRitualSymbol
          ritual={ritual}
          className="relative z-10 h-20 w-20 sm:h-28 sm:w-28"
        />
      </div>

      {/* Rodapé do card: APENAS 2 linhas centralizadas */}
      <div className="flex flex-1 flex-col items-center justify-center gap-1 border-t border-[#292932] px-3 py-2.5 sm:px-4 sm:py-3.5 text-center">
        <h3 className="font-display text-sm font-bold leading-snug text-[#ECECEF] line-clamp-2">
          {ritual.name}
        </h3>
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#6E6E7A] tabular-nums">
          {ritual.circle}º Círculo · {peCost} PE
        </span>
      </div>
    </button>
  );
});

export function RitualLibraryModal({
  open,
  onClose,
  agent,
  allLibraryRituals,
  onUpdate,
}: {
  open: boolean;
  onClose: () => void;
  agent: Agent;
  allLibraryRituals: AgentRitual[];
  onUpdate: (updater: (prev: Agent) => Agent) => void;
}) {
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [elementFilter, setElementFilter] = useState<
    "Todos" | ParanormalElement
  >("Todos");
  const [circleFilter, setCircleFilter] = useState<number>(0);
  const [sourceFilter, setSourceFilter] = useState<"todos" | ContentSource>(
    "todos"
  );
  const [showSourcesPanel, setShowSourcesPanel] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(RITUAL_BATCH_SIZE);

  const [selectedRitual, setSelectedRitual] = useState<AgentRitual | null>(
    null
  );
  const [detailVersion, setDetailVersion] = useState<RitualVersion>("Normal");

  useEffect(() => {
    setVisibleCount(RITUAL_BATCH_SIZE);
  }, [deferredSearch, elementFilter, circleFilter, sourceFilter]);

  const filteredRituals = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    const matched = allLibraryRituals.filter((r) => {
      if (elementFilter !== "Todos" && r.element !== elementFilter) {
        return false;
      }
      if (circleFilter > 0 && r.circle !== circleFilter) {
        return false;
      }
      if (
        sourceFilter !== "todos" &&
        (r.source ?? "livro_basico") !== sourceFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.element.toLowerCase().includes(q) ||
        `${r.circle}º`.includes(q)
      );
    });
    return sortRitualsCanonically(matched);
  }, [allLibraryRituals, deferredSearch, elementFilter, circleFilter, sourceFilter]);

  const knownRitualIds = useMemo(
    () => new Set(agent.rituals.map((x) => x.id)),
    [agent.rituals]
  );

  const visibleRituals = useMemo(
    () => filteredRituals.slice(0, visibleCount),
    [filteredRituals, visibleCount]
  );

  const handleClose = () => {
    setSelectedRitual(null);
    setDetailVersion("Normal");
    onClose();
  };

  const handleOpenDetail = (rit: AgentRitual) => {
    setSelectedRitual(rit);
    setDetailVersion("Normal");
  };

  const isSelectedKnown = selectedRitual
    ? agent.rituals.some((x) => x.id === selectedRitual.id)
    : false;

  const selectedSuperiorInfo = selectedRitual
    ? resolveSuperiorInfo(selectedRitual)
    : null;
  const selectedHasSuperior = selectedRitual
    ? hasSuperiorForm(selectedRitual)
    : false;

  const detailVersions: RitualVersion[] = useMemo(() => {
    if (!selectedRitual) return ["Normal"];
    const list: RitualVersion[] = ["Normal"];
    if (selectedRitual.discente) list.push("Discente");
    if (selectedRitual.verdadeira) list.push("Verdadeira");
    if (selectedHasSuperior) list.push("Superior");
    return list;
  }, [selectedRitual, selectedHasSuperior]);

  const selectedVersionText = useMemo(() => {
    if (!selectedRitual) return "";
    if (detailVersion === "Discente") {
      return selectedRitual.discente || "Sem versão Discente cadastrada.";
    }
    if (detailVersion === "Verdadeira") {
      return selectedRitual.verdadeira || "Sem versão Verdadeira cadastrada.";
    }
    if (detailVersion === "Superior") {
      return selectedSuperiorInfo?.efeitoSuperior || selectedRitual.description;
    }
    return selectedRitual.description;
  }, [selectedRitual, detailVersion, selectedSuperiorInfo]);

  const handleToggleLearn = (rit: AgentRitual) => {
    const already = agent.rituals.some((x) => x.id === rit.id);
    if (already) {
      onUpdate((prev) => ({
        ...prev,
        rituals: prev.rituals.filter((x) => x.id !== rit.id),
      }));
    } else {
      onUpdate((prev) => ({
        ...prev,
        rituals: [rit, ...prev.rituals],
      }));
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={`Biblioteca de Rituais (${allLibraryRituals.length})`}
      maxWidth="lg:max-w-5xl lg:w-[95vw]"
      heightClass="lg:h-[88vh]"
      fullScreenMobile
      noPadding
    >
      {selectedRitual ? (
        /* ================= VISÃO DE DETALHES DO RITUAL ================= */
        <div className="flex h-full flex-col min-h-0">
          {/* Top Bar: ← Voltar para os rituais */}
          <div className="shrink-0 flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-base)] px-5 py-3">
            <button
              type="button"
              onClick={() => {
                setSelectedRitual(null);
                setDetailVersion("Normal");
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-panel)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Voltar para os rituais
            </button>

            <div className="flex items-center gap-2">
              <SourceBadge source={selectedRitual.source} />
              {isSelectedKnown && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/45 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                  <Check className="h-3 w-3" /> Aprendido
                </span>
              )}
            </div>
          </div>

          {/* Scrollable Detail Content */}
          <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 space-y-5">
            {/* Hero Header with Featured Symbol */}
            <div
              className="flex flex-col sm:flex-row items-center sm:items-start gap-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-panel)] p-5"
              style={{
                backgroundImage:
                  ELEMENT_RADIAL_GLOW[selectedRitual.element] ??
                  ELEMENT_RADIAL_GLOW.Variável,
              }}
            >
              <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-base)]/70 p-3 shadow-inner">
                <ThemedRitualSymbol
                  ritual={selectedRitual}
                  className="h-24 w-24"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-2.5 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide",
                      ELEMENT_STYLES[selectedRitual.element].badge
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        ELEMENT_STYLES[selectedRitual.element].dot
                      )}
                    />
                    {selectedRitual.element}
                  </span>
                  <Badge variant="outline" className="font-mono text-[11px]">
                    {selectedRitual.circle}º Círculo ·{" "}
                    {selectedRitual.peCost ??
                      RITUAL_CIRCLE_BASE_PE[selectedRitual.circle]}{" "}
                    PE
                  </Badge>
                  {selectedRitual.isCorrentesDaRealidade && (
                    <Badge variant="purple" className="font-mono text-[10px]">
                      CORRENTES DA REALIDADE
                    </Badge>
                  )}
                  {selectedHasSuperior && (
                    <Badge variant="warning" className="font-mono text-[10px]">
                      {selectedRitual.isSuperior ? "SUPERIOR" : "+ SUPERIOR"}
                    </Badge>
                  )}
                </div>

                <h3 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  {selectedRitual.name}
                </h3>

                {/* Ficha técnica em chips com ícones */}
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-base)]/80 px-2.5 py-1 text-xs text-[var(--text-body)]">
                    <Clock className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                    <strong className="text-[var(--text-primary)]">
                      Execução:
                    </strong>{" "}
                    {selectedRitual.execution}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-base)]/80 px-2.5 py-1 text-xs text-[var(--text-body)]">
                    <Crosshair className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                    <strong className="text-[var(--text-primary)]">
                      Alcance:
                    </strong>{" "}
                    {selectedRitual.range}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-base)]/80 px-2.5 py-1 text-xs text-[var(--text-body)]">
                    <Target className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                    <strong className="text-[var(--text-primary)]">
                      Alvo/Área:
                    </strong>{" "}
                    {selectedRitual.target}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-base)]/80 px-2.5 py-1 text-xs text-[var(--text-body)]">
                    <Hourglass className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    <strong className="text-[var(--text-primary)]">
                      Duração:
                    </strong>{" "}
                    {selectedRitual.duration}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-base)]/80 px-2.5 py-1 text-xs text-[var(--text-body)]">
                    <Shield className="h-3.5 w-3.5 text-rose-400 shrink-0" />
                    <strong className="text-[var(--text-primary)]">
                      Resistência:
                    </strong>{" "}
                    {selectedRitual.resistance}
                  </span>
                </div>
              </div>
            </div>

            {/* Abas: Normal / Discente / Verdadeiro / Superior */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-base)] p-1.5">
                {detailVersions.map((ver) => {
                  const vCost = calculateRitualPeCost({
                    circle: selectedRitual.circle,
                    version: ver,
                    basePeOverride: selectedRitual.peCost,
                    discenteCost: selectedRitual.discenteCost,
                    verdadeiraCost: selectedRitual.verdadeiraCost,
                    superiorCost: selectedSuperiorInfo?.peCost,
                  });
                  const active = detailVersion === ver;
                  const verLabel = ver === "Verdadeira" ? "Verdadeiro" : ver;
                  return (
                    <button
                      key={ver}
                      type="button"
                      onClick={() => setDetailVersion(ver)}
                      className={cn(
                        "flex-1 min-w-[110px] rounded-md px-3 py-2 font-mono text-xs font-semibold transition-colors tabular-nums",
                        active
                          ? "bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-hover)] shadow-sm"
                          : "border border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      {verLabel} · {vCost} PE
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-panel)] p-5 space-y-3">
                {detailVersion === "Discente" && selectedRitual.discentePrereq && (
                  <p className="font-mono text-[11px] text-amber-400">
                    Requer: {selectedRitual.discentePrereq}
                  </p>
                )}
                {detailVersion === "Verdadeira" &&
                  selectedRitual.verdadeiraPrereq && (
                    <p className="font-mono text-[11px] text-amber-400">
                      Requer: {selectedRitual.verdadeiraPrereq}
                    </p>
                  )}

                <p className="text-sm leading-[1.7] text-[var(--text-body)] whitespace-pre-line">
                  {selectedVersionText}
                </p>

                {detailVersion === "Superior" && (
                  <div className="mt-3 rounded-lg border border-amber-500/35 bg-amber-500/5 p-3.5 space-y-1.5 text-xs">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      Forma Superior · Conjuração Complexa
                    </p>
                    <p className="text-[var(--text-body)]">
                      {SUPERIOR_REQUIREMENT_TEXT}
                    </p>
                    {selectedSuperiorInfo?.execution && (
                      <p className="font-mono text-[11px] text-[var(--text-body)]">
                        Execução Superior:{" "}
                        <strong className="text-amber-200">
                          {selectedSuperiorInfo.execution}
                        </strong>
                      </p>
                    )}
                    {selectedSuperiorInfo?.conjuracao && (
                      <p className="text-[var(--text-body)]">
                        <strong>Conjuração:</strong>{" "}
                        {selectedSuperiorInfo.conjuracao}
                      </p>
                    )}
                    {selectedSuperiorInfo?.consequencias && (
                      <p className="text-[var(--text-body)]">
                        <strong>Consequências:</strong>{" "}
                        {selectedSuperiorInfo.consequencias}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sticky Footer: + Aprender Ritual / Remover da Ficha */}
          <div className="shrink-0 sticky bottom-0 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-[var(--bg-base)] px-3.5 pt-2.5 pb-[max(0.85rem,env(safe-area-inset-bottom))] lg:px-5 lg:py-4">
            <span className="hidden sm:inline font-mono text-xs text-[var(--text-muted)]">
              {selectedRitual.element === "Medo"
                ? "Ritual de Medo · Isento de Custo do Paranormal"
                : `Custo do Paranormal · Ocultismo DT ${
                    20 +
                    (selectedRitual.peCost ??
                      RITUAL_CIRCLE_BASE_PE[selectedRitual.circle])
                  }`}
            </span>

            <div className="flex w-full sm:w-auto items-center justify-end gap-2">
              <Button
                variant="outline"
                size="md"
                onClick={() => {
                  setSelectedRitual(null);
                  setDetailVersion("Normal");
                }}
                className="hidden sm:inline-flex"
              >
                Voltar
              </Button>
              {isSelectedKnown ? (
                <Button
                  variant="danger"
                  size="md"
                  onClick={() => handleToggleLearn(selectedRitual)}
                  className="w-full sm:w-auto"
                >
                  <Trash2 className="h-4 w-4" /> Remover da Ficha
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => handleToggleLearn(selectedRitual)}
                  className="w-full sm:w-auto"
                >
                  <Plus className="h-4 w-4" /> Aprender Ritual
                </Button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ================= GRADE VISUAL DE 3 COLUNAS ================= */
        <div className="flex flex-1 h-full flex-col min-h-0 overflow-hidden">
          {/* Sticky Top Filters Bar */}
          <div className="vera-modal-filters shrink-0 border-b border-[var(--border-hairline)] bg-[var(--bg-base)] px-3 py-2 lg:px-5 lg:py-3.5 space-y-2 lg:space-y-3">
            <div className="hidden lg:flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-[0.16em] text-[var(--text-muted)]">
              <div className="flex items-center gap-2">
                <GeneralSymbol name="sigilos" className="h-5 w-5 opacity-80" />
                <span>Biblioteca · Sigilos</span>
              </div>
              <span className="tabular-nums">
                {filteredRituals.length} ritual
                {filteredRituals.length === 1 ? "" : "is"} exibido
                {filteredRituals.length === 1 ? "" : "s"}
              </span>
            </div>

            {/* Search + Sources Row */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar ritual por nome, elemento ou círculo..."
                  className="h-8 lg:h-9 pl-9 text-xs"
                />
              </div>

              <button
                type="button"
                onClick={() => setMobileFiltersOpen((v) => !v)}
                className={cn(
                  "lg:hidden inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md border px-2.5 font-mono text-[11px] transition-colors touch-manipulation",
                  mobileFiltersOpen || sourceFilter !== "todos" || circleFilter > 0
                    ? "border-indigo-400 bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-panel)] text-[var(--text-muted)]"
                )}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filtros</span>
              </button>

              <div className="hidden lg:flex items-center gap-2 shrink-0">
                <Select
                  value={sourceFilter}
                  onChange={(e) =>
                    setSourceFilter(e.target.value as "todos" | ContentSource)
                  }
                  className="h-9 w-auto text-xs"
                >
                  <option value="todos">Todas as Fontes</option>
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

                <button
                  type="button"
                  onClick={() => setShowSourcesPanel((v) => !v)}
                  className={cn(
                    "h-9 rounded-md border px-3 font-mono text-[11px] transition-colors touch-manipulation",
                    showSourcesPanel
                      ? "border-indigo-400 bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-panel)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {showSourcesPanel ? "Ocultar Fontes" : "Fontes & Suplementos"}
                </button>
              </div>
            </div>

            {mobileFiltersOpen && (
              <div className="lg:hidden flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-panel)] p-2">
                <Select
                  value={sourceFilter}
                  onChange={(e) =>
                    setSourceFilter(e.target.value as "todos" | ContentSource)
                  }
                  className="h-8 flex-1 min-w-[140px] text-xs"
                >
                  <option value="todos">Todas as Fontes</option>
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

                <button
                  type="button"
                  onClick={() => setShowSourcesPanel((v) => !v)}
                  className={cn(
                    "h-8 rounded-md border px-2.5 font-mono text-[10px] transition-colors touch-manipulation",
                    showSourcesPanel
                      ? "border-indigo-400 bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-base)] text-[var(--text-muted)]"
                  )}
                >
                  {showSourcesPanel ? "Ocultar" : "Suplementos"}
                </button>

                {/* Circle Pills inside mobile filter drawer */}
                <div className="flex w-full flex-nowrap items-center gap-1 overflow-x-auto vera-no-scrollbar pt-0.5">
                  {[
                    { value: 0, label: "Todos Círc." },
                    { value: 1, label: "1º" },
                    { value: 2, label: "2º" },
                    { value: 3, label: "3º" },
                    { value: 4, label: "4º" },
                  ].map((c) => {
                    const active = circleFilter === c.value;
                    return (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setCircleFilter(c.value)}
                        className={cn(
                          "shrink-0 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap touch-manipulation",
                          active
                            ? "border-indigo-400 bg-indigo-500/15 text-[var(--text-primary)]"
                            : "border-[var(--border-hairline)] bg-[var(--bg-base)] text-[var(--text-muted)]"
                        )}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {showSourcesPanel && (
              <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-panel)] p-2.5">
                <SourceToggleGroup
                  compact
                  enabled={agent.enabledSources}
                  onToggle={(src) =>
                    onUpdate((prev) => ({
                      ...prev,
                      enabledSources: toggleSourceList(
                        prev.enabledSources,
                        src
                      ),
                    }))
                  }
                  onSetCommunity={(on) =>
                    onUpdate((prev) => ({
                      ...prev,
                      enabledSources: setCommunityList(
                        prev.enabledSources,
                        on
                      ),
                    }))
                  }
                />
              </div>
            )}

            {/* Compact Quick Filter Pills: Elemento (1 horizontal row on mobile) + Círculo (Desktop) */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              {/* Element Pills */}
              <div className="flex flex-nowrap lg:flex-wrap items-center gap-1.5 overflow-x-auto vera-no-scrollbar">
                <button
                  type="button"
                  onClick={() => setElementFilter("Todos")}
                  className={cn(
                    "shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors touch-manipulation",
                    elementFilter === "Todos"
                      ? "border-indigo-400 bg-indigo-500/15 text-[var(--text-primary)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-panel)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  )}
                >
                  Todos
                </button>
                {ELEMENT_FILTERS.map((el) => {
                  const st = ELEMENT_STYLES[el];
                  const ev = ELEMENT_VISUALS[el];
                  const ElIcon = ev.icon;
                  const active = elementFilter === el;
                  return (
                    <button
                      key={el}
                      type="button"
                      onClick={() =>
                        setElementFilter(active ? "Todos" : el)
                      }
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors touch-manipulation",
                        active
                          ? st.badge
                          : "border-[var(--border-hairline)] bg-[var(--bg-panel)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      <ElIcon className={cn("h-3 w-3", ev.iconColor)} />
                      {el}
                    </button>
                  );
                })}
              </div>

              {/* Circle Pills (Desktop inline) */}
              <div className="hidden lg:flex flex-wrap items-center gap-1 shrink-0">
                {[
                  { value: 0, label: "Todos" },
                  { value: 1, label: "1º" },
                  { value: 2, label: "2º" },
                  { value: 3, label: "3º" },
                  { value: 4, label: "4º" },
                ].map((c) => {
                  const active = circleFilter === c.value;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setCircleFilter(c.value)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors touch-manipulation",
                        active
                          ? "border-indigo-400 bg-indigo-500/15 text-[var(--text-primary)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-panel)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Scrollable 3-Column Visual Cards Grid */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain vera-touch-scroll p-3 sm:p-5">
            {filteredRituals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border-hairline)] bg-[var(--bg-panel)] p-12 text-center space-y-2">
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Nenhum ritual encontrado com esses filtros.
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Tente limpar a busca ou selecionar outro elemento/círculo.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                  {visibleRituals.map((rit) => (
                    <RitualVisualCard
                      key={rit.id}
                      ritual={rit}
                      alreadyKnown={knownRitualIds.has(rit.id)}
                      onClick={() => handleOpenDetail(rit)}
                    />
                  ))}
                </div>
                {filteredRituals.length > visibleRituals.length && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + RITUAL_BATCH_SIZE)}
                    className="w-full rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-panel)] py-2.5 font-mono text-xs text-[var(--text-primary)] hover:border-[var(--border-hover)] transition-colors touch-manipulation"
                  >
                    Mostrar mais ({filteredRituals.length - visibleRituals.length} restantes)
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
