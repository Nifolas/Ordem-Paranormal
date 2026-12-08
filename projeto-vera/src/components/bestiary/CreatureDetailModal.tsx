"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  Dices,
  Download,
  Eye,
  Footprints,
  Heart,
  Loader2,
  Send,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
} from "lucide-react";
import type { ParanormalElement, Threat, ThreatAttack } from "@/types/ordem";
import { getCreatureImage, getCreatureVariants } from "@/lib/asset-map";
import {
  buildGroupTokenGallery,
  type BestiaryGroup,
  type GroupTokenItem,
} from "@/lib/bestiary-groups";
import { getCreatureAppearance } from "@/data/creature-appearances";
import {
  downloadTransparentImage,
  slugifyFilename,
} from "@/lib/token-download";
import { rollDiceFormula, rollOrdemTest } from "@/lib/ordem-rules";
import { useAppStore } from "@/store/useAppStore";
import { ELEMENT_STYLES, cn } from "@/lib/utils";
import { ElementSymbol, ElementWatermark } from "@/components/ui/ElementSymbol";
import { SourceBadge } from "@/components/SourceToggles";
import { Badge, Button, Modal } from "@/components/ui/primitives";
import { CreatureAssetsPopup } from "./CreatureAssetsPopup";

function inferActionType(attack: ThreatAttack): string {
  if (attack.actionType) return attack.actionType;
  const text = `${attack.name} ${attack.notes ?? ""}`.toLowerCase();
  if (/rea[cç][aã]o/.test(text)) return "Reação";
  if (/livre/.test(text)) return "Livre";
  if (/movimento/.test(text)) return "Movimento";
  if (/completa/.test(text)) return "Completa";
  return "Padrão";
}

function splitChips(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(/[;,]|\s+e\s+/i)
    .map((s) => s.trim())
    .filter(Boolean);
}

function detectChipElement(chip: string): ParanormalElement | null {
  const lower = chip.toLowerCase();
  if (lower.includes("sangue")) return "Sangue";
  if (lower.includes("morte")) return "Morte";
  if (lower.includes("conhecimento")) return "Conhecimento";
  if (lower.includes("energia")) return "Energia";
  if (lower.includes("medo")) return "Medo";
  return null;
}

export function CreatureDetailModal({
  threat,
  group,
  onClose,
  onSelectForm,
  onOpenLightbox,
  onSendToInitiative,
  onToggleEnigma,
}: {
  threat: Threat | null;
  group?: BestiaryGroup | null;
  onClose: () => void;
  onSelectForm?: (formThreatId: string) => void;
  onOpenLightbox?: (src: string) => void;
  onSendToInitiative?: (threat: Threat) => void;
  onToggleEnigma?: (threat: Threat) => void;
}) {
  const { pushRoll } = useAppStore();
  const [activeTab, setActiveTab] = useState<"status" | "acoes">("status");
  const [assetsPopupOpen, setAssetsPopupOpen] = useState(false);
  const [previewSrc, setPreviewSrc] = useState<string>("");
  const [downloadingSingle, setDownloadingSingle] = useState(false);

  const tokens: GroupTokenItem[] = useMemo(() => {
    if (!threat) return [];
    if (group) return buildGroupTokenGallery(group);
    return getCreatureVariants(threat).map((v) => ({
      id: v.id,
      label: v.label,
      src: v.src,
      formThreatId: threat.id,
      formLabel: "Padrão",
      formVd: threat.vd,
      isDifferentForm: false,
    }));
  }, [group, threat]);

  // Reset tab when opening a different creature group
  useEffect(() => {
    setActiveTab("status");
    setAssetsPopupOpen(false);
  }, [group?.id, threat ? true : false]);

  // Sync preview image whenever active threat/form changes
  useEffect(() => {
    if (!threat) {
      setPreviewSrc("");
      return;
    }
    const primary = getCreatureImage(threat) ?? tokens[0]?.src ?? "";
    setPreviewSrc(primary);
  }, [threat, tokens]);

  if (!threat) return null;

  const st = ELEMENT_STYLES[threat.element] ?? ELEMENT_STYLES.Sangue;
  const machucadoPv = Math.floor(threat.pv / 2);
  const activeImageSrc = previewSrc || getCreatureImage(threat);
  const hasMultipleAssets = tokens.length > 1;
  const appearance = getCreatureAppearance(threat);

  const handleQuickDownload = async () => {
    if (!activeImageSrc) return;
    if (hasMultipleAssets) {
      setAssetsPopupOpen(true);
      return;
    }
    if (downloadingSingle) return;
    setDownloadingSingle(true);
    try {
      const slug = slugifyFilename(threat.name.replace(/\([^)]*\)/g, "").trim());
      await downloadTransparentImage(activeImageSrc, slug);
    } finally {
      setDownloadingSingle(false);
    }
  };

  const handleRollAttackTest = (atk: ThreatAttack) => {
    const res = rollOrdemTest({
      attributeValue: atk.diceCount,
      bonus: atk.testBonus,
      threatRange: atk.threatRange,
    });
    pushRoll({
      actorName: threat.name,
      label: `Ataque: ${atk.name}`,
      kind: "threat",
      element: threat.element,
      formula: res.formula,
      diceRolled: res.diceRolled,
      chosenDie: res.chosenDie,
      mode: res.mode,
      bonus: res.bonus,
      total: res.total,
      isNat20: res.isNat20,
      isNat1: res.isNat1,
      isCriticalThreat: res.isCriticalThreat,
    });
  };

  const handleRollAttackDamage = (atk: ThreatAttack, isCrit: boolean) => {
    const res = rollDiceFormula({
      formula: atk.damageFormula,
      isCritical: isCrit,
      critMultiplier: atk.critMultiplier,
    });
    pushRoll({
      actorName: threat.name,
      label: `${isCrit ? "Crítico" : "Dano"}: ${atk.name} (${atk.damageType})`,
      kind: "damage",
      element: threat.element,
      formula: res.effectiveFormula,
      diceRolled: res.diceRolled,
      mode: "sum",
      bonus: res.bonus,
      total: res.total,
      details: res.breakdown,
    });
  };

  const sensesText = threat.senses
    ? [
        threat.senses.percepcao ? `Percepção ${threat.senses.percepcao}` : null,
        threat.senses.iniciativa ? `Iniciativa ${threat.senses.iniciativa}` : null,
        ...(threat.senses.especiais ?? []),
      ]
        .filter(Boolean)
        .join(" • ")
    : null;

  const resistanceChips = splitChips(threat.resistances);
  const immunityChips = splitChips(threat.immunities);
  const vulnerabilityChips = splitChips(threat.vulnerabilities);

  return (
    <>
      <Modal
        open={Boolean(threat)}
        onClose={onClose}
        title={threat.name}
        description={`${threat.type} • ${threat.size} • VD ${threat.vd}`}
        maxWidth="lg:max-w-3xl lg:w-[95vw]"
        heightClass="lg:h-[88vh]"
        fullScreenMobile
        noPadding
      >
        <div className="flex flex-1 h-full min-h-0 flex-col bg-[#141418] overflow-hidden">
          {/* Cabeçalho Sóbrio & Compacto (Estilo Dossiê) */}
          <div className="vera-modal-filters shrink-0 border-b border-[#292932] bg-[#141418] px-3.5 py-2.5 lg:px-5 lg:py-4 space-y-2 lg:space-y-3">
            <div className="flex flex-row items-center gap-3 lg:gap-4">
              {/* Arte da criatura com marca d'água colorida do elemento ao fundo */}
              <div className="relative h-20 w-20 sm:h-32 sm:w-32 lg:h-36 lg:w-36 shrink-0 overflow-hidden rounded-[3px] border border-[#292932] bg-[#0D0D10]">
                <ElementWatermark
                  element={threat.element}
                  className="absolute inset-0 m-auto h-28 w-28 opacity-[0.15]"
                />
                {activeImageSrc ? (
                  onOpenLightbox ? (
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(activeImageSrc)}
                      className="relative z-10 flex h-full w-full items-center justify-center p-2 focus:outline-none"
                      title="Clique para ampliar a arte"
                      aria-label={`Ampliar arte de ${threat.name}`}
                    >
                      <img
                        src={activeImageSrc}
                        alt={threat.name}
                        className="h-full w-full object-contain"
                      />
                    </button>
                  ) : (
                    <div className="relative z-10 flex h-full w-full items-center justify-center p-2">
                      <img
                        src={activeImageSrc}
                        alt={threat.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )
                ) : (
                  <div className="relative z-10 flex h-full w-full items-center justify-center">
                    <ElementSymbol
                      element={threat.element}
                      colored
                      className="h-16 w-16 opacity-55"
                    />
                  </div>
                )}

                {/* Vinheta suave nas bordas para fundir a arte ao fundo do card */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-8 bg-gradient-to-t from-[var(--bg-base)]/80 via-transparent to-transparent"
                />

                {activeImageSrc && (
                  <button
                    type="button"
                    onClick={() => void handleQuickDownload()}
                    title={
                      hasMultipleAssets
                        ? `Baixar PNG sem fundo (${tokens.length} versões)`
                        : "Baixar PNG sem fundo"
                    }
                    aria-label={`Baixar PNG sem fundo de ${threat.name}`}
                    className="absolute right-1.5 bottom-1.5 z-20 flex h-7 w-7 items-center justify-center rounded-[3px] border border-[#292932] bg-[#0D0D10]/85 text-[#9A9AA6] transition-colors hover:border-[#3E3E4B] hover:text-[#ECECEF]"
                  >
                    {downloadingSingle ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" strokeWidth={1.5} />
                    ) : (
                      <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                    )}
                  </button>
                )}
              </div>

              {/* Identidade & Ação Rápida */}
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ElementSymbol
                      element={threat.element}
                      colored
                      className="h-6 w-6 shrink-0"
                    />
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-lg font-bold text-[#ECECEF] leading-tight">
                        {threat.name}
                      </h2>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[#6E6E7A] mt-0.5">
                        {threat.type} • {threat.size}
                      </p>
                    </div>
                  </div>

                  {onSendToInitiative && (
                    <Button
                      size="xs"
                      variant="primary"
                      onClick={() => onSendToInitiative(threat)}
                      className="shrink-0"
                    >
                      <Send className="h-3 w-3" strokeWidth={1.5} />
                      <span>Enviar para Iniciativa</span>
                    </Button>
                  )}
                </div>

                {/* Etiquetas retangulares finas (1 único VD) */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={cn(
                      "rounded-[2px] border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider",
                      st.badge
                    )}
                  >
                    {threat.element}
                  </span>
                  {threat.secondaryElements?.map((sec) => (
                    <span
                      key={sec}
                      className={cn(
                        "rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                        ELEMENT_STYLES[sec].badge
                      )}
                    >
                      + {sec}
                    </span>
                  ))}
                  <Badge variant="default">VD {threat.vd}</Badge>
                  <SourceBadge source={threat.source} />
                </div>

                {/* Seletor compacto de Formas (apenas quando houver 2+ fichas com status diferentes) */}
                {group && group.forms.length > 1 && onSelectForm && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {group.forms.map((form) => {
                      const active = form.threat.id === threat.id;
                      return (
                        <button
                          key={form.threat.id}
                          type="button"
                          onClick={() => onSelectForm(form.threat.id)}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors",
                            active
                              ? "border-[#ECECEF] bg-[#ECECEF] text-[#0D0D10] font-bold"
                              : "border-[#292932] bg-[#1B1B21] text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF]"
                          )}
                        >
                          <span>{form.shortLabel}</span>
                          <span className={active ? "text-[#0D0D10]/75" : "text-[#6E6E7A]"}>
                            · VD {form.threat.vd}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Barra de Abas estilo C.R.I.S. (2 abas principais, linhas secas) */}
            <div className="flex flex-nowrap items-center gap-1 overflow-x-auto vera-no-scrollbar border-t border-[#292932] pt-2 lg:pt-3">
              <button
                type="button"
                onClick={() => setActiveTab("status")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[3px] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors border",
                  activeTab === "status"
                    ? "bg-[#ECECEF] text-[#0D0D10] border-[#ECECEF]"
                    : "bg-transparent text-[#9A9AA6] border-transparent hover:bg-[#1B1B21] hover:text-[#ECECEF]"
                )}
              >
                <Shield className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Ficha & Status</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("acoes")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[3px] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors border",
                  activeTab === "acoes"
                    ? "bg-[#ECECEF] text-[#0D0D10] border-[#ECECEF]"
                    : "bg-transparent text-[#9A9AA6] border-transparent hover:bg-[#1B1B21] hover:text-[#ECECEF]"
                )}
              >
                <Swords className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Ações & Poderes</span>
                <span
                  className={cn(
                    "rounded-[2px] px-1.5 py-0.5 font-mono text-[10px]",
                    activeTab === "acoes"
                      ? "bg-[#0D0D10]/15 text-[#0D0D10]"
                      : "bg-[#1B1B21] text-[#9A9AA6]"
                  )}
                >
                  {threat.attacks.length + threat.abilities.length}
                </span>
              </button>
            </div>
          </div>

          {/* Conteúdo rolável da aba ativa */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain vera-touch-scroll px-3.5 py-3 lg:px-5 lg:py-4 vera-dropdown-scroll">
            {activeTab === "status" ? (
              <div className="space-y-4">
                {/* 1. Resumo de Aparência discreto */}
                <div className="rounded-[3px] border border-[#292932] bg-[#1B1B21] px-3.5 py-2.5">
                  <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6E6E7A] mb-1">
                    Aparência
                  </span>
                  <p className="text-xs text-[#ECECEF] leading-relaxed">
                    {appearance}
                  </p>
                </div>

                {/* 2. Minificha de Combate */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-[3px] border border-[#292932] bg-[#1B1B21] p-3">
                    <span className="flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-400">
                      <Heart className="h-3 w-3" strokeWidth={1.5} /> PV
                    </span>
                    <div className="mt-1 font-mono text-xl font-bold text-[#ECECEF] tabular-nums leading-none">
                      {threat.pv}
                    </div>
                    <span className="mt-1 block font-mono text-[10px] text-[#6E6E7A]">
                      Machucado: {machucadoPv}
                    </span>
                  </div>

                  <div className="rounded-[3px] border border-[#292932] bg-[#1B1B21] p-3">
                    <span className="flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9A9AA6]">
                      <Shield className="h-3 w-3" strokeWidth={1.5} /> Defesa
                    </span>
                    <div className="mt-1 font-mono text-xl font-bold text-[#ECECEF] tabular-nums leading-none">
                      {threat.defense}
                    </div>
                    <span className="mt-1 block font-mono text-[10px] text-[#6E6E7A]">
                      {threat.size}
                    </span>
                  </div>

                  <div className="rounded-[3px] border border-[#292932] bg-[#1B1B21] p-3">
                    <span className="flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9A9AA6]">
                      <Footprints className="h-3 w-3" strokeWidth={1.5} /> Deslocamento
                    </span>
                    <div className="mt-1 font-mono text-base font-bold text-[#ECECEF] leading-snug">
                      {threat.displacement}
                    </div>
                  </div>

                  <div className="rounded-[3px] border border-[#292932] bg-[#1B1B21] p-3">
                    <span className="flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-400">
                      <AlertTriangle className="h-3 w-3" strokeWidth={1.5} /> Presença Perturb.
                    </span>
                    <div className="mt-1 font-mono text-xs font-bold text-[#ECECEF] leading-snug">
                      DT {threat.disturbingPresence.dt} •{" "}
                      {threat.disturbingPresence.damage}
                    </div>
                    {(threat.disturbingPresence.nexImmunity ?? 0) > 0 && (
                      <span className="mt-1 block font-mono text-[10px] text-[#6E6E7A]">
                        Imune NEX {threat.disturbingPresence.nexImmunity}%+
                      </span>
                    )}
                  </div>
                </div>

                {/* Sentidos / Iniciativa */}
                {sensesText && (
                  <div className="flex items-center gap-2 rounded-[3px] border border-[#292932] bg-[#1B1B21] px-3.5 py-2 text-xs text-[#ECECEF]">
                    <Eye className="h-3.5 w-3.5 shrink-0 text-[#9A9AA6]" strokeWidth={1.5} />
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">Sentidos:</span>
                    <span className="text-[#ECECEF]">{sensesText}</span>
                  </div>
                )}

                {/* 3. Atributos (5 células compactas) */}
                <div className="grid grid-cols-5 gap-2 text-center">
                  {(["AGI", "FOR", "INT", "PRE", "VIG"] as const).map((k) => (
                    <div
                      key={k}
                      className="rounded-[3px] border border-[#292932] bg-[#1B1B21] py-2"
                    >
                      <span className="block font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6E6E7A]">
                        {k}
                      </span>
                      <span className="mt-0.5 block font-mono text-lg font-bold text-[#ECECEF] tabular-nums">
                        {threat.attributes[k]}
                      </span>
                    </div>
                  ))}
                </div>

                {/* 4. Resistências, Imunidades e Vulnerabilidades em chips retangulares */}
                {(resistanceChips.length > 0 ||
                  immunityChips.length > 0 ||
                  vulnerabilityChips.length > 0) && (
                  <div className="rounded-[3px] border border-[#292932] bg-[#1B1B21] p-3.5 space-y-2.5">
                    {resistanceChips.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A9AA6]">
                          Resistências
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {resistanceChips.map((chip) => {
                            const chipEl = detectChipElement(chip);
                            return (
                              <span
                                key={chip}
                                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#292932] bg-[#141418] px-2 py-0.5 font-mono text-[11px] text-[#ECECEF]"
                              >
                                {chipEl && (
                                  <ElementSymbol
                                    element={chipEl}
                                    colored
                                    className="h-3.5 w-3.5 shrink-0"
                                  />
                                )}
                                {chip}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {immunityChips.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9A9AA6]">
                          Imunidades
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {immunityChips.map((chip) => {
                            const chipEl = detectChipElement(chip);
                            return (
                              <span
                                key={chip}
                                className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#292932] bg-[#141418] px-2 py-0.5 font-mono text-[11px] text-[#ECECEF]"
                              >
                                {chipEl && (
                                  <ElementSymbol
                                    element={chipEl}
                                    colored
                                    className="h-3.5 w-3.5 shrink-0"
                                  />
                                )}
                                {chip}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {vulnerabilityChips.length > 0 && (
                      <div className="space-y-1.5 rounded-[2px] border border-red-500/35 bg-red-950/20 p-2.5">
                        <span className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-red-400">
                          <AlertTriangle className="h-3 w-3 shrink-0" />
                          Vulnerabilidades
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {vulnerabilityChips.map((chip) => {
                            const chipEl = detectChipElement(chip);
                            return (
                              <span
                                key={chip}
                                className="inline-flex items-center gap-1.5 rounded-[2px] border border-red-500/50 bg-red-950/50 px-2 py-0.5 font-mono text-[11px] font-semibold text-red-200"
                              >
                                {chipEl && (
                                  <ElementSymbol
                                    element={chipEl}
                                    colored
                                    className="h-3.5 w-3.5 shrink-0"
                                  />
                                )}
                                {chip}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 5. Perícias e Testes de Resistência */}
                <div className="rounded-[3px] border border-[#292932] bg-[#1B1B21] p-3.5 space-y-2.5">
                  <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6E6E7A]">
                    Testes de Resistência & Perícias
                  </span>
                  <div className="grid grid-cols-3 gap-2 font-mono text-xs">
                    <div className="rounded-[2px] border border-[#292932] bg-[#141418] px-2.5 py-2 text-center">
                      <span className="block text-[10px] uppercase text-[#6E6E7A]">
                        Fortitude
                      </span>
                      <span className="font-bold text-[#ECECEF]">
                        {threat.saveFormulas?.fortitude ??
                          `+${threat.saves.fortitude}`}
                      </span>
                    </div>
                    <div className="rounded-[2px] border border-[#292932] bg-[#141418] px-2.5 py-2 text-center">
                      <span className="block text-[10px] uppercase text-[#6E6E7A]">
                        Reflexos
                      </span>
                      <span className="font-bold text-[#ECECEF]">
                        {threat.saveFormulas?.reflexos ??
                          `+${threat.saves.reflexos}`}
                      </span>
                    </div>
                    <div className="rounded-[2px] border border-[#292932] bg-[#141418] px-2.5 py-2 text-center">
                      <span className="block text-[10px] uppercase text-[#6E6E7A]">
                        Vontade
                      </span>
                      <span className="font-bold text-[#ECECEF]">
                        {threat.saveFormulas?.vontade ??
                          `+${threat.saves.vontade}`}
                      </span>
                    </div>
                  </div>

                  {threat.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1.5 border-t border-[#292932]">
                      {threat.skills.map((sk) => (
                        <span
                          key={sk.name}
                          className="rounded-[2px] border border-[#292932] bg-[#141418] px-2.5 py-1 font-mono text-[11px] text-[#9A9AA6]"
                        >
                          {sk.name}{" "}
                          <span className="text-[#ECECEF] font-semibold">
                            {sk.dice}d20+{sk.bonus}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* ABA 2: AÇÕES & PODERES */
              <div className="space-y-5">
                {/* Seção 1: Ações de Combate */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#ECECEF]">
                      <Swords className="h-3.5 w-3.5 text-[#9A9AA6]" strokeWidth={1.5} />
                      <span>Ações de Combate ({threat.attacks.length})</span>
                    </h3>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#6E6E7A]">
                      Clique para rolar
                    </span>
                  </div>

                  {threat.attacks.length === 0 ? (
                    <p className="rounded-[3px] border border-[#292932] bg-[#1B1B21] px-3.5 py-3 text-xs text-[#9A9AA6]">
                      Nenhum ataque direto registrado para esta ameaça.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {threat.attacks.map((atk) => {
                        const actionType = inferActionType(atk);
                        return (
                          <div
                            key={atk.id}
                            className="rounded-[3px] border border-[#292932] bg-[#1B1B21] p-3.5 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-display text-sm font-bold text-[#ECECEF]">
                                  {atk.name}
                                </span>
                                <span className="rounded-[2px] border border-[#292932] bg-[#141418] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                                  {actionType}
                                </span>
                                {atk.range && (
                                  <span className="font-mono text-[10px] text-[#6E6E7A]">
                                    • {atk.range}
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleRollAttackTest(atk)}
                                  className="inline-flex items-center gap-1 rounded-[3px] border border-[#ECECEF] bg-[#ECECEF] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#0D0D10] hover:bg-white transition-colors"
                                  title="Rolar teste de ataque"
                                >
                                  <Dices className="h-3 w-3" strokeWidth={1.5} />
                                  <span>
                                    Teste {atk.diceCount}d20+{atk.testBonus}
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRollAttackDamage(atk, false)}
                                  className="inline-flex items-center gap-1 rounded-[3px] border border-red-900/70 bg-[#991B1B]/25 px-2.5 py-1 font-mono text-[11px] font-semibold text-red-200 hover:bg-[#B91C1C]/35 transition-colors"
                                  title="Rolar dano"
                                >
                                  <span>
                                    Dano {atk.damageFormula} {atk.damageType}
                                  </span>
                                </button>
                                {atk.critMultiplier > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => handleRollAttackDamage(atk, true)}
                                    className="rounded-[3px] border border-[#292932] bg-[#141418] px-2 py-1 font-mono text-[10px] font-semibold text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF] transition-colors"
                                    title="Rolar dano crítico"
                                  >
                                    Crít ×{atk.critMultiplier}
                                  </button>
                                )}
                              </div>
                            </div>
                            {atk.notes && (
                              <p className="text-xs text-[#9A9AA6] leading-relaxed">
                                {atk.notes}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Seção 2: Poderes & Habilidades (separada visualmente) */}
                <div className="border-t border-[#292932] pt-4 space-y-2.5">
                  <h3 className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#ECECEF]">
                    <Sparkles className="h-3.5 w-3.5 text-[#9A9AA6]" strokeWidth={1.5} />
                    <span>Poderes & Habilidades ({threat.abilities.length})</span>
                  </h3>

                  {threat.abilities.length === 0 ? (
                    <p className="rounded-[3px] border border-[#292932] bg-[#1B1B21] px-3.5 py-3 text-xs text-[#9A9AA6]">
                      Nenhuma habilidade especial adicional registrada.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {threat.abilities.map((ab) => (
                        <div
                          key={ab.id}
                          className="rounded-[3px] border border-[#292932] bg-[#1B1B21] p-3.5 space-y-1"
                        >
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-display text-xs font-bold text-[#ECECEF]">
                              {ab.name}
                            </span>
                            {ab.actionType && (
                              <span className="rounded-[2px] border border-[#292932] bg-[#141418] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                                {ab.actionType}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#9A9AA6] leading-relaxed">
                            {ab.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Enigma de Medo (quando existir) */}
                  {threat.enigmaOfFear && (
                    <div className="mt-3 rounded-[3px] border border-[#3E3E4B] border-l-2 border-l-[#CBD5E1] bg-[#1B1B21] p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#ECECEF]">
                          <ShieldAlert className="h-3.5 w-3.5 text-[#CBD5E1]" strokeWidth={1.5} />
                          <span>Enigma de Medo</span>
                        </span>
                        {onToggleEnigma && (
                          <button
                            type="button"
                            onClick={() => onToggleEnigma(threat)}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors",
                              threat.enigmaResolved
                                ? "border-emerald-700/60 bg-emerald-950/50 text-emerald-300"
                                : "border-[#292932] bg-[#141418] text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF]"
                            )}
                          >
                            {threat.enigmaResolved ? (
                              <>
                                <Check className="h-3 w-3" strokeWidth={1.5} />
                                <span>Resolvido</span>
                              </>
                            ) : (
                              <span>Marcar Resolvido</span>
                            )}
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-[#9A9AA6] leading-relaxed">
                        {threat.enigmaOfFear}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* Pop-up de Versões / Tokens PNG (z-[110] acima do modal da ficha) */}
      <CreatureAssetsPopup
        open={assetsPopupOpen}
        onClose={() => setAssetsPopupOpen(false)}
        creatureName={group?.displayName ?? threat.name}
        baseVd={group?.baseThreat.vd ?? threat.vd}
        tokens={tokens}
        activePreviewSrc={activeImageSrc ?? undefined}
        onUsePreview={(tok) => {
          setPreviewSrc(tok.src);
          setAssetsPopupOpen(false);
        }}
      />
    </>
  );
}
