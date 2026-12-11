"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Coffee,
  Download,
  Dumbbell,
  ImageDown,
  Maximize2,
  MoreHorizontal,
  Pencil,
  Printer,
  RotateCcw,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { TermTooltip } from "@/components/ui/TermTooltip";
import { ElementSymbol } from "@/components/ui/ElementSymbol";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { AffinityPickerModal } from "./AffinityPickerModal";
import type {
  Agent,
  AgentClassId,
  InterludeBonusDie,
  OrganizationId,
  ParanormalElement,
  Patente,
} from "@/types/ordem";
import { BASE_ORIGINS, getOriginById } from "@/data/origins";
import { ALL_CLASSES, getClassById } from "@/data/classes";
import { BASE_TRAILS } from "@/data/trails";
import { COMMUNITY_ORIGINS, COMMUNITY_TRAILS } from "@/data/supplements";
import { filterByEnabledSources, isCommunitySource } from "@/data/sources";
import { ORGANIZATIONS, getOrganization } from "@/data/organizations";
import {
  SourceToggleGroup,
  setCommunityList,
  toggleSourceList,
} from "@/components/SourceToggles";
import { getAgentSkillList } from "@/data/skills";
import {
  calculateVitals,
  getAgentEffectiveVitals,
  getPrestigeRangeForPatente,
  NEX_STEPS,
  normalizeCatalogId,
  PATENTE_DETAILS,
  resolveAgentPrestigeAndCredit,
  rollDiceFormula,
  SURVIVOR_STAGES,
} from "@/lib/ordem-rules";
import { exportAgentToJson } from "@/services/storage";
import { exportAgentCardPng } from "@/lib/agent-card-export";
import { toggleVeraFocusMode } from "@/components/layout/CommandPalette";
import { pushAppToast } from "@/lib/toast";
import { cn, ELEMENT_STYLES, formatSigned } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { useAuth } from "@/components/providers/AuthProvider";
import { uploadOptimizedImage } from "@/lib/supabase/storage-upload";
import dynamic from "next/dynamic";
const InterludeModal = dynamic(
  () => import("./InterludeModal").then((m) => m.InterludeModal),
  { ssr: false }
);
import {
  Button,
  Input,
  Modal,
  Select,
} from "@/components/ui/primitives";

const PATENTES: Patente[] = [
  "Recruta",
  "Operador",
  "Agente Especial",
  "Oficial de Operações",
  "Agente de Elite",
];

const ELEMENTS: ParanormalElement[] = [
  "Sangue",
  "Morte",
  "Conhecimento",
  "Energia",
];

const AFFINITY_TOP_LINE: Record<ParanormalElement, string> = {
  Sangue: "linear-gradient(90deg, transparent 3%, #ef4444 50%, transparent 97%)",
  Morte: "linear-gradient(90deg, transparent 3%, #e4e4e7 50%, transparent 97%)",
  Conhecimento: "linear-gradient(90deg, transparent 3%, #facc15 50%, transparent 97%)",
  Energia: "linear-gradient(90deg, transparent 3%, #22d3ee 28%, #a855f7 55%, #ec4899 78%, transparent 97%)",
  Medo: "linear-gradient(90deg, transparent 3%, #67e8f9 50%, transparent 97%)",
  Variável: "linear-gradient(90deg, transparent 3%, #38bdf8 50%, transparent 97%)",
  Realidade: "linear-gradient(90deg, transparent 3%, #10b981 50%, transparent 97%)",
};

export function SheetTacticalHeader({
  agent,
  onUpdate,
}: {
  agent: Agent;
  onUpdate: (updater: (prev: Agent) => Agent) => void;
}) {
  const { homebrew, quickDiceMod, setQuickDiceMod, pushRoll } = useAppStore();
  const [configOpen, setConfigOpen] = useState(false);
  const [interludeOpen, setInterludeOpen] = useState(false);
  const [affinityPickerOpen, setAffinityPickerOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(agent.name);
  const [optionsMenuOpen, setOptionsMenuOpen] = useState(false);

  useEffect(() => {
    setNameDraft(agent.name);
  }, [agent.name]);

  const commitNameEdit = () => {
    const trimmed = nameDraft.trim();
    if (trimmed && trimmed !== agent.name) {
      onUpdate((prev) => ({ ...prev, name: trimmed }));
    } else {
      setNameDraft(agent.name);
    }
    setEditingName(false);
  };

  const handleSelectAffinity = (next: ParanormalElement | undefined) => {
    onUpdate((prev) => ({
      ...prev,
      affinityElement: next,
    }));
    pushAppToast({
      variant: "success",
      title: next ? `Afinidade definida: ${next}` : "Afinidade removida",
      description: next
        ? `Poderes paranormais de ${next} agora ativam bônus de Afinidade automaticamente.`
        : "O agente não possui mais elemento de afinidade vinculado.",
    });
  };
  const [optionsCoords, setOptionsCoords] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const optionsMenuRef = useRef<HTMLDivElement>(null);
  const optionsPortalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!optionsMenuOpen) return;
    const updatePosition = () => {
      if (!optionsMenuRef.current) return;
      const rect = optionsMenuRef.current.getBoundingClientRect();
      const menuWidth = 256;
      setOptionsCoords({
        top: rect.bottom + 6,
        left: Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8)),
      });
    };
    updatePosition();
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        optionsMenuRef.current &&
        !optionsMenuRef.current.contains(target) &&
        (!optionsPortalRef.current || !optionsPortalRef.current.contains(target))
      ) {
        setOptionsMenuOpen(false);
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
  }, [optionsMenuOpen]);

  const handleSpendBonusDie = (die: InterludeBonusDie) => {
    const res = rollDiceFormula({ formula: die.dieFormula });
    pushRoll({
      actorName: agent.name,
      actorId: agent.id,
      label: `Dado Bônus (${die.source === "exercitar" ? "Exercitar-se" : "Leitura"})`,
      kind: "free",
      formula: `+${die.dieFormula}`,
      diceRolled: res.diceRolled,
      mode: "sum",
      bonus: 0,
      total: res.total,
      details: `${die.label} • Somar +${res.total} ao teste de ${die.appliesTo.join("/")}`,
    });
    onUpdate((prev) => ({
      ...prev,
      interludeBonusDice: (prev.interludeBonusDice ?? []).filter(
        (d) => d.id !== die.id
      ),
    }));
  };

  const allOrigins = useMemo(() => {
    const enabledCommunity = filterByEnabledSources(
      COMMUNITY_ORIGINS,
      agent.enabledSources
    );
    const currentCommunity = COMMUNITY_ORIGINS.find(
      (o) =>
        o.id === agent.originId || o.id === normalizeCatalogId(agent.originId)
    );
    const community =
      currentCommunity &&
      !enabledCommunity.some((o) => o.id === currentCommunity.id)
        ? [...enabledCommunity, currentCommunity]
        : enabledCommunity;
    return [...BASE_ORIGINS, ...community, ...homebrew.origins];
  }, [homebrew.origins, agent.enabledSources, agent.originId]);

  const classTrails = useMemo(() => {
    const enabledCommunity = filterByEnabledSources(
      COMMUNITY_TRAILS,
      agent.enabledSources
    );
    const currentCommunity = COMMUNITY_TRAILS.find(
      (t) =>
        t.id === agent.trilhaId || t.id === normalizeCatalogId(agent.trilhaId)
    );
    const community =
      currentCommunity &&
      !enabledCommunity.some((t) => t.id === currentCommunity.id)
        ? [...enabledCommunity, currentCommunity]
        : enabledCommunity;
    return [
      ...BASE_TRAILS,
      ...community,
      ...(homebrew.trails ?? []),
    ].filter((t) => t.classId === agent.classId);
  }, [agent.classId, agent.enabledSources, agent.trilhaId, homebrew.trails]);

  const origin = getOriginById(agent.originId, homebrew.origins);
  const cls = getClassById(agent.classId);
  const professionSpec = getAgentSkillList(agent)
    .find((s) => s.id === "profissao")
    ?.especializacao?.trim();
  const trail = classTrails.find(
    (t) =>
      t.id === agent.trilhaId || t.id === normalizeCatalogId(agent.trilhaId)
  );
  const vitals = getAgentEffectiveVitals(agent);

  const elemStyle = agent.affinityElement
    ? ELEMENT_STYLES[agent.affinityElement]
    : null;

  const trilhaUnlocked =
    agent.classId === "sobrevivente"
      ? (agent.stage ?? 1) >= 2
      : agent.nex >= 10;

  const affinityUnlocked = agent.classId !== "sobrevivente" && agent.nex >= 50;

  const normalizedTrailVal = trail?.id ?? "";
  const normalizedOriginVal =
    allOrigins.find(
      (o) =>
        o.id === agent.originId || o.id === normalizeCatalogId(agent.originId)
    )?.id ?? agent.originId;

  const { user } = useAuth();

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { url } = await uploadOptimizedImage({
        file,
        userId: user?.id ?? null,
        folder: "avatars",
        assetId: agent.id,
        maxDim: 512,
      });
      onUpdate((prev) => ({ ...prev, avatar: url }));
    } catch {
      // Ignora erro de imagem inválida/muito grande sem quebrar a ficha
    } finally {
      e.target.value = "";
    }
  };

  const handleNexChange = (nextNex: number) => {
    onUpdate((prev) => {
      const oldVitals = getAgentEffectiveVitals(prev);
      const nextAuto = calculateVitals({
        classId: prev.classId,
        nex: nextNex,
        stage: prev.stage,
        vig: prev.attributes.VIG,
        pre: prev.attributes.PRE,
        patente: prev.patente,
        optionalRules: prev.optionalRules,
        transcenderCount: oldVitals.transcenderCount,
        halfInitialSan: Boolean(
          getOriginById(prev.originId, homebrew.origins)?.efeitosPassivos
            ?.metadeSanInicial ||
            getOriginById(prev.originId, homebrew.origins)?.halfInitialSan ||
            normalizeCatalogId(prev.originId) === "cultista_arrependido"
        ),
        permanentSanLoss: prev.permanentSanLoss ?? 0,
      });
      return {
        ...prev,
        nex: nextNex,
        trilhaId: nextNex < 10 ? null : prev.trilhaId,
        status: {
          ...prev.status,
          pv: {
            ...prev.status.pv,
            current: prev.status.pv.autoCalc
              ? Math.max(
                  0,
                  prev.status.pv.current + (nextAuto.maxPv - oldVitals.maxPv)
                )
              : prev.status.pv.current,
          },
          san: {
            ...prev.status.san,
            current: prev.status.san.autoCalc
              ? Math.max(
                  0,
                  prev.status.san.current + (nextAuto.maxSan - oldVitals.maxSan)
                )
              : prev.status.san.current,
          },
          pe: {
            ...prev.status.pe,
            current: prev.status.pe.autoCalc
              ? Math.max(
                  0,
                  prev.status.pe.current + (nextAuto.maxPe - oldVitals.maxPe)
                )
              : prev.status.pe.current,
          },
        },
      };
    });
  };

  const handleStageChange = (nextStage: number) => {
    onUpdate((prev) => ({
      ...prev,
      stage: nextStage,
      trilhaId: nextStage < 2 ? null : prev.trilhaId,
    }));
  };

  const handleTogglePdRule = () => {
    onUpdate((prev) => {
      const rules = prev.optionalRules ?? [];
      const has = rules.includes("jogando_sem_sanidade");
      const nextRules = has
        ? rules.filter((r) => r !== "jogando_sem_sanidade")
        : [...rules, "jogando_sem_sanidade" as const];
      const nextVitals = calculateVitals({
        classId: prev.classId,
        nex: prev.nex,
        stage: prev.stage,
        vig: prev.attributes.VIG,
        pre: prev.attributes.PRE,
        patente: prev.patente,
        optionalRules: nextRules,
      });
      return {
        ...prev,
        optionalRules: nextRules,
        status: {
          ...prev.status,
          pd: prev.status.pd ?? {
            current: nextVitals.maxPd,
            temp: 0,
            maxOverride: null,
            autoCalc: true,
          },
        },
      };
    });
  };

  return (
    <>
      <div
        className={cn(
          "relative z-30 overflow-hidden rounded-[3px] border border-white/10 bg-zinc-950/85 backdrop-blur-sm border-l-[3px] shadow-sm",
          elemStyle ? elemStyle.borderLeft : "border-l-zinc-500"
        )}
      >
        {/* Fio de luz superior discreto na cor da Afinidade (visível em todos os temas) */}
        {agent.affinityElement && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-90"
            style={{
              background: AFFINITY_TOP_LINE[agent.affinityElement],
            }}
          />
        )}

        {/* Unified Clean Top Bar: ← Agentes + Avatar & Identity + NEX Selector + Interlúdio + ⋯ Opções */}
        <div className="px-4 py-3.5 sm:px-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3.5 min-w-0">
            <Link
              href="/agentes"
              className="inline-flex items-center gap-1.5 rounded-[3px] border border-white/10 bg-[#121218] px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition-colors shrink-0"
              title="Voltar para lista de agentes"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Agentes</span>
            </Link>

            <div className="relative shrink-0">
              <label
                className={cn(
                  "group relative block h-12 w-12 cursor-pointer overflow-hidden rounded-[3px] border bg-[#09090B]",
                  agent.affinityElement && elemStyle
                    ? elemStyle.border
                    : "border-white/15"
                )}
              >
                {agent.avatar ? (
                  <img
                    src={agent.avatar}
                    alt={agent.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserAvatar
                    src={null}
                    alt={agent.name}
                    shape="rounded"
                    className="h-full w-full border-0"
                  />
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/70 opacity-0 transition-opacity group-hover:opacity-100">
                  <Upload className="h-3.5 w-3.5 text-zinc-100" />
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>

              {/* Selo compacto de Afinidade ancorado no canto inferior direito do retrato */}
              {agent.affinityElement && elemStyle && (
                <button
                  type="button"
                  onClick={() => affinityUnlocked && setAffinityPickerOpen(true)}
                  disabled={!affinityUnlocked}
                  title={
                    affinityUnlocked
                      ? `Afinidade com ${agent.affinityElement} — clique para alterar`
                      : `Afinidade com ${agent.affinityElement}`
                  }
                  className={cn(
                    "absolute -bottom-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full border bg-[var(--bg-base)] shadow-md transition-transform",
                    elemStyle.border,
                    affinityUnlocked && "cursor-pointer hover:scale-110"
                  )}
                >
                  <ElementSymbol
                    element={agent.affinityElement}
                    colored
                    className="h-3.5 w-3.5"
                  />
                </button>
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                {editingName ? (
                  <input
                    autoFocus
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    onBlur={commitNameEdit}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") commitNameEdit();
                      if (e.key === "Escape") {
                        setNameDraft(agent.name);
                        setEditingName(false);
                      }
                    }}
                    aria-label="Nome do agente"
                    className="rounded-[3px] border border-[var(--border-hover)] bg-[var(--bg-base)] px-2 py-0.5 font-display text-lg sm:text-xl font-bold tracking-tight text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)] max-w-[260px] sm:max-w-[360px]"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setNameDraft(agent.name);
                      setEditingName(true);
                    }}
                    title="Clique para renomear o agente"
                    className="group/name inline-flex items-center gap-1.5 rounded-[3px] text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--focus-ring)] max-w-full"
                  >
                    <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-tight truncate">
                      {agent.name || "Agente sem nome"}
                    </h1>
                    <Pencil className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] opacity-0 transition-opacity group-hover/name:opacity-100 group-focus-visible/name:opacity-100" />
                  </button>
                )}
                {agent.player && (
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    · {agent.player}
                  </span>
                )}
                {agent.affinityElement && elemStyle ? (
                  <button
                    type="button"
                    onClick={() => affinityUnlocked && setAffinityPickerOpen(true)}
                    disabled={!affinityUnlocked}
                    title={
                      affinityUnlocked
                        ? "Clique para alterar o Elemento de Afinidade"
                        : `Afinidade com ${agent.affinityElement}`
                    }
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-[3px] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-opacity",
                      elemStyle.badge,
                      affinityUnlocked && "cursor-pointer hover:opacity-85"
                    )}
                  >
                    <ElementSymbol
                      element={agent.affinityElement}
                      colored
                      className="h-3 w-3 shrink-0"
                    />
                    Afinidade · {agent.affinityElement}
                  </button>
                ) : (
                  affinityUnlocked && (
                    <button
                      type="button"
                      onClick={() => setAffinityPickerOpen(true)}
                      title="NEX 50%+ desbloqueado: clique para escolher seu Elemento de Afinidade"
                      className="inline-flex items-center gap-1.5 rounded-[3px] border border-amber-400/50 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300 transition-colors hover:bg-amber-400/20"
                    >
                      <Sparkles className="h-3 w-3" />
                      + Escolher Afinidade
                    </button>
                  )
                )}
                {quickDiceMod !== 0 && (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-[3px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                      quickDiceMod > 0
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                        : "border-red-500/40 bg-red-500/10 text-red-300"
                    )}
                    title="Modificador global de d20 ativo"
                  >
                    Mod d20: {formatSigned(quickDiceMod)}d
                  </span>
                )}
              </div>

              {/* 1 Clean Line of Subtitle: Origem · Classe · Trilha · Patente */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-body)]">
                <span className="font-medium text-[var(--text-primary)]">
                  {origin?.name ?? "Origem"}
                </span>
                {professionSpec && (
                  <>
                    <span className="text-[var(--text-muted)]">·</span>
                    <span>{professionSpec}</span>
                  </>
                )}
                <span className="text-[var(--text-muted)]">·</span>
                <span className="font-medium text-[var(--text-primary)]">
                  {cls.name}
                </span>
                {trail && (
                  <>
                    <span className="text-[var(--text-muted)]">·</span>
                    <span>{trail.name}</span>
                  </>
                )}
                <span className="text-[var(--text-muted)]">·</span>
                <TermTooltip
                  term="Patente"
                  label={agent.patente}
                  showIcon={false}
                />
              </div>
            </div>
          </div>

          {/* Right Controls: NEX Selector + Interlúdio + ⋯ Opções */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {agent.classId === "sobrevivente" ? (
              <select
                value={agent.stage ?? 1}
                onChange={(e) => handleStageChange(Number(e.target.value))}
                aria-label="Seletor de Estágio"
                className="h-8 rounded-md border border-white/15 bg-[#121218] px-2.5 font-mono text-xs font-bold text-zinc-100 focus:outline-none focus:border-zinc-300"
              >
                {SURVIVOR_STAGES.map((st) => (
                  <option key={st} value={st} className="bg-zinc-950">
                    Estágio {st} (NEX 0%)
                  </option>
                ))}
              </select>
            ) : (
              <select
                value={agent.nex}
                onChange={(e) => handleNexChange(Number(e.target.value))}
                aria-label="Seletor de NEX"
                className="h-8 rounded-md border border-white/15 bg-[#121218] px-2.5 font-mono text-xs font-bold text-zinc-100 focus:outline-none focus:border-zinc-300"
              >
                {NEX_STEPS.map((n) => (
                  <option key={n} value={n} className="bg-zinc-950">
                    NEX {n}%
                  </option>
                ))}
              </select>
            )}

            <Button
              variant="default"
              size="sm"
              onClick={() => setInterludeOpen(true)}
              className="h-8 rounded-md"
              title="Abrir Assistente de Cena de Interlúdio (Dormir, Relaxar, Alimentar-se, Exercitar, Ler...)"
            >
              <Coffee className="h-3.5 w-3.5 text-amber-400" />
              <span>Interlúdio</span>
            </Button>

            {/* Dropdown Menu: ⋯ Opções (renderizado via Portal com z-50 para nunca ficar atrás de outros cards) */}
            <div ref={optionsMenuRef} className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setOptionsMenuOpen((v) => !v)}
                className="h-8 rounded-md px-2.5"
                aria-label="Opções da ficha"
              >
                <MoreHorizontal className="h-4 w-4" />
                <span>Opções</span>
              </Button>

              {optionsMenuOpen &&
                optionsCoords &&
                typeof document !== "undefined" &&
                createPortal(
                  <div
                    ref={optionsPortalRef}
                    style={{
                      top: optionsCoords.top,
                      left: optionsCoords.left,
                    }}
                    className="fixed z-50 w-64 rounded-lg border border-white/20 bg-[#121218] p-2 shadow-2xl space-y-1 text-xs text-[#F4F4F5]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setOptionsMenuOpen(false);
                        setConfigOpen(true);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-zinc-200 hover:bg-white/10 transition-colors"
                    >
                      <Settings2 className="h-3.5 w-3.5 text-zinc-400" />
                      <span>Configurar Dossiê</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        handleTogglePdRule();
                        setOptionsMenuOpen(false);
                      }}
                      className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-zinc-200 hover:bg-white/10 transition-colors"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Sparkles className="h-3.5 w-3.5 text-purple-400" />
                        <span>Alternar SAN/PE (Modo PD)</span>
                      </span>
                      <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                        {vitals.usingPd ? "PD" : "SAN/PE"}
                      </span>
                    </button>

                    <div className="rounded-md border border-white/10 bg-zinc-950/60 px-2.5 py-2 space-y-1.5">
                      <div className="flex items-center justify-between text-zinc-300">
                        <span className="inline-flex items-center gap-1.5">
                          <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-400" />
                          <span>Modificador Global d20</span>
                        </span>
                        {quickDiceMod !== 0 && (
                          <button
                            type="button"
                            onClick={() => setQuickDiceMod(0)}
                            className="font-mono text-[10px] text-zinc-400 hover:text-white underline"
                          >
                            Zerar
                          </button>
                        )}
                      </div>
                      <div className="flex items-center justify-between rounded border border-white/10 bg-zinc-950 px-2 py-1 font-mono">
                        <button
                          type="button"
                          onClick={() => setQuickDiceMod(quickDiceMod - 1)}
                          className="rounded px-2 py-0.5 text-zinc-300 hover:bg-white/10"
                          title="Desvantagem (-1d20)"
                        >
                          -1d
                        </button>
                        <span
                          className={cn(
                            "font-bold tabular-nums",
                            quickDiceMod > 0
                              ? "text-emerald-400"
                              : quickDiceMod < 0
                              ? "text-red-400"
                              : "text-zinc-300"
                          )}
                        >
                          {quickDiceMod === 0
                            ? "0d20"
                            : `${formatSigned(quickDiceMod)}d20`}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuickDiceMod(quickDiceMod + 1)}
                          className="rounded px-2 py-0.5 text-zinc-300 hover:bg-white/10"
                          title="Vantagem (+1d20)"
                        >
                          +1d
                        </button>
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-1 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setOptionsMenuOpen(false);
                          toggleVeraFocusMode();
                        }}
                        className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-zinc-200 hover:bg-white/10 transition-colors"
                      >
                        <span className="inline-flex items-center gap-2.5">
                          <Maximize2 className="h-3.5 w-3.5 text-emerald-400" />
                          <span>Modo Mesa / Foco</span>
                        </span>
                        <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300">
                          F
                        </kbd>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setOptionsMenuOpen(false);
                          window.setTimeout(() => window.print(), 60);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-zinc-200 hover:bg-white/10 transition-colors"
                      >
                        <Printer className="h-3.5 w-3.5 text-sky-400" />
                        <span>Imprimir / Salvar PDF (A4)</span>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          setOptionsMenuOpen(false);
                          const ok = await exportAgentCardPng(agent);
                          if (ok) {
                            pushAppToast({
                              variant: "success",
                              title: "Card PNG gerado!",
                              description: `Credencial de "${agent.name}" baixada em 1200×630.`,
                            });
                          }
                        }}
                        className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-zinc-200 hover:bg-white/10 transition-colors"
                      >
                        <ImageDown className="h-3.5 w-3.5 text-amber-300" />
                        <span>Exportar Card PNG</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setOptionsMenuOpen(false);
                          exportAgentToJson(agent);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-zinc-200 hover:bg-white/10 transition-colors"
                      >
                        <Download className="h-3.5 w-3.5 text-zinc-400" />
                        <span>Exportar JSON</span>
                      </button>
                    </div>
                  </div>,
                  document.body
                )}
            </div>
          </div>
        </div>

        {/* Banner de Marco NEX 50%+: escolha rápida em 1 clique quando ainda sem afinidade */}
        {affinityUnlocked && !agent.affinityElement && (
          <div className="border-t border-amber-500/25 bg-[var(--bg-base)]/80 px-4 py-2.5 sm:px-5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span className="font-mono text-[11px] text-[var(--text-primary)]">
                <strong className="uppercase tracking-wider text-amber-300">
                  NEX 50%+
                </strong>{" "}
                — Escolha seu Elemento de Afinidade:
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {ELEMENTS.map((el) => (
                <button
                  key={el}
                  type="button"
                  onClick={() => handleSelectAffinity(el)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-[3px] border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider transition-all hover:scale-[1.02]",
                    ELEMENT_STYLES[el].badge
                  )}
                >
                  <ElementSymbol element={el} colored className="h-3.5 w-3.5" />
                  {el}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Active Interlude Bonus Dice & Mission PE Penalty Strip (only shown when active) */}
        {((agent.interludeBonusDice?.length ?? 0) > 0 ||
          (agent.missionPeMaxPenalty ?? 0) > 0) && (
          <div className="border-t border-white/10 bg-[#0B0B0F]/75 px-4 py-2.5 sm:px-5 flex flex-wrap items-center gap-2">
            {(agent.interludeBonusDice ?? []).length > 0 && (
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#8E8E9E]">
                Bônus de Interlúdio (clique para rolar e gastar):
              </span>
            )}
            {(agent.interludeBonusDice ?? []).map((die) => (
              <div
                key={die.id}
                className={cn(
                  "inline-flex items-center rounded-sm border font-mono text-[11px] overflow-hidden",
                  die.source === "exercitar"
                    ? "border-emerald-500/40 bg-emerald-600/10 text-emerald-300"
                    : "border-purple-500/40 bg-purple-600/10 text-purple-300"
                )}
              >
                <button
                  type="button"
                  onClick={() => handleSpendBonusDie(die)}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 hover:bg-white/10 transition-colors"
                  title={`Rolar e gastar ${die.label}`}
                >
                  {die.source === "exercitar" ? (
                    <Dumbbell className="h-3 w-3" />
                  ) : (
                    <BookOpen className="h-3 w-3" />
                  )}
                  <span>
                    +{die.dieFormula} ({die.appliesTo.join("/")})
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate((prev) => ({
                      ...prev,
                      interludeBonusDice: (
                        prev.interludeBonusDice ?? []
                      ).filter((d) => d.id !== die.id),
                    }))
                  }
                  className="px-1 py-0.5 opacity-60 hover:opacity-100 border-l border-current/20"
                  title="Descartar dado bônus sem rolar"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>
            ))}

            {(agent.missionPeMaxPenalty ?? 0) > 0 && (
              <div className="ml-auto inline-flex items-center gap-2 rounded-sm border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                <span>
                  Sucesso a Qualquer Custo: -{agent.missionPeMaxPenalty}{" "}
                  {vitals.usingPd ? "PD" : "PE"} máx.
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate((prev) => ({ ...prev, missionPeMaxPenalty: 0 }))
                  }
                  className="inline-flex items-center gap-0.5 underline hover:text-white"
                  title="Restaurar ao fim da missão"
                >
                  <RotateCcw className="h-2.5 w-2.5" /> Restaurar
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal: Assistente de Interlúdio (lazy) */}
      {interludeOpen && (
        <InterludeModal
          open={interludeOpen}
          onClose={() => setInterludeOpen(false)}
          agent={agent}
          onUpdate={onUpdate}
        />
      )}

      {/* Modal: Configurar Dossiê (Origem, Classe, Trilha, Patente, Afinidade, Transcender) */}
      <Modal
        open={configOpen}
        onClose={() => setConfigOpen(false)}
        title="Configuração do Dossiê"
        description="Edite identidade, origem, classe, trilha, patente, afinidade e regras opcionais."
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="font-mono text-[10px] uppercase tracking-wider text-[#8E8E9E] block mb-1">
              Nome do Jogador
            </label>
            <Input
              value={agent.player}
              onChange={(e) =>
                onUpdate((prev) => ({ ...prev, player: e.target.value }))
              }
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#8E8E9E] block mb-1">
                Classe
              </label>
              <Select
                value={agent.classId}
                onChange={(e) => {
                  const nextClass = e.target.value as AgentClassId;
                  onUpdate((prev) => ({
                    ...prev,
                    classId: nextClass,
                    trilhaId: null,
                    nex:
                      nextClass === "sobrevivente"
                        ? 0
                        : Math.max(5, prev.nex || 5),
                    stage:
                      nextClass === "sobrevivente"
                        ? prev.stage ?? 1
                        : undefined,
                  }));
                }}
              >
                {ALL_CLASSES.filter(
                  (c) =>
                    !isCommunitySource(c.source) ||
                    c.id === agent.classId ||
                    (agent.enabledSources ?? []).includes(c.source)
                ).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {isCommunitySource(c.source) ? " (Comunidade)" : ""}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#8E8E9E] block mb-1">
                Trilha
              </label>
              <Select
                value={normalizedTrailVal}
                disabled={!trilhaUnlocked}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    trilhaId: e.target.value || null,
                  }))
                }
              >
                <option value="">
                  {trilhaUnlocked ? "Sem trilha" : "Bloqueada (NEX 10% / Est. 2)"}
                </option>
                {classTrails.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#8E8E9E] block mb-1">
                Origem
              </label>
              <Select
                value={normalizedOriginVal}
                onChange={(e) =>
                  onUpdate((prev) => ({ ...prev, originId: e.target.value }))
                }
              >
                {allOrigins.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#8E8E9E] block mb-1">
                Patente
              </label>
              <Select
                value={agent.patente}
                onChange={(e) => {
                  const nextPatente = e.target.value as Patente;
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
                }}
              >
                {PATENTES.map((p) => (
                  <option key={p} value={p}>
                    {p} ({PATENTE_DETAILS[p].minPrestige}+ PP)
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#8E8E9E] block mb-1">
                Afinidade (NEX 50%+)
              </label>
              <Select
                value={agent.affinityElement ?? ""}
                disabled={!affinityUnlocked}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    affinityElement:
                      (e.target.value as ParanormalElement) || undefined,
                  }))
                }
              >
                <option value="">
                  {affinityUnlocked ? "Nenhuma" : "Requer NEX 50%+"}
                </option>
                {ELEMENTS.map((el) => (
                  <option key={el} value={el}>
                    {el}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#8E8E9E] block mb-1">
                Transcender (reduz ganho SAN)
              </label>
              <div className="flex h-9 items-center justify-between rounded-sm border border-[#22222A] bg-[#09090B] px-3 font-mono text-xs">
                <button
                  type="button"
                  onClick={() =>
                    onUpdate((prev) => ({
                      ...prev,
                      transcenderCount: Math.max(
                        0,
                        (prev.transcenderCount ?? 0) - 1
                      ),
                    }))
                  }
                  className="text-[#8E8E9E] hover:text-[#F4F4F5] px-1.5"
                >
                  -
                </button>
                <span className="font-bold text-[#F4F4F5] tabular-nums">
                  {vitals.transcenderCount}×
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdate((prev) => ({
                      ...prev,
                      transcenderCount: (prev.transcenderCount ?? 0) + 1,
                    }))
                  }
                  className="text-[#8E8E9E] hover:text-[#F4F4F5] px-1.5"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-[#22222A] pt-3">
            <label className="font-mono text-[10px] uppercase tracking-wider text-[#8E8E9E] block">
              Organização da Realidade
            </label>
            <Select
              value={getOrganization(agent.organization).id}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  organization: e.target.value as OrganizationId,
                }))
              }
            >
              {ORGANIZATIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </Select>
            {(() => {
              const org = getOrganization(agent.organization);
              return (
                <div className="rounded-sm border border-[#22222A] bg-[#0B0B0F] p-2.5 space-y-1">
                  <p className="font-mono text-[10px] font-bold text-[#D4D4D8]">
                    {org.abilityName}
                  </p>
                  <p className="text-[11px] text-[#A1A1AA]">
                    {org.abilityDescription}
                  </p>
                  <ul className="list-disc pl-4 text-[11px] text-[#8E8E9E]">
                    {org.rules.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              );
            })()}
          </div>

          <div className="space-y-2 border-t border-[#22222A] pt-3">
            <label className="font-mono text-[10px] uppercase tracking-wider text-[#8E8E9E] block">
              Livros & Suplementos Ativos nesta Ficha
            </label>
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

          <div className="flex justify-end pt-2 border-t border-[#22222A]">
            <Button variant="primary" onClick={() => setConfigOpen(false)}>
              Concluir
            </Button>
          </div>
        </div>
      </Modal>
      <AffinityPickerModal
        open={affinityPickerOpen}
        onClose={() => setAffinityPickerOpen(false)}
        currentElement={agent.affinityElement}
        onSelect={handleSelectAffinity}
      />
    </>
  );
}
