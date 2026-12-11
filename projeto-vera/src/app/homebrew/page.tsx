"use client";

import React, { useRef, useState } from "react";
import {
  Backpack,
  BookOpen,
  Check,
  Compass,
  Copy,
  Download,
  Eye,
  Flame,
  FlaskConical,
  Pencil,
  Plus,
  Skull,
  Sparkles,
  Swords,
  Trash2,
  Upload,
  X,
  Zap,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { SKILLS_LIST } from "@/data/skills";
import { cn, ELEMENT_STYLES, generateId } from "@/lib/utils";
import { pushAppToast } from "@/lib/toast";
import type {
  AgentClassId,
  AgentRitual,
  InventoryItem,
  ItemCategory,
  ItemCategoryType,
  OriginDefinition,
  ParanormalElement,
  PowerCategory,
  PowerDefinition,
  SkillKey,
  Threat,
  TrailDefinition,
} from "@/types/ordem";
import { ITEM_CATEGORY_META } from "@/data/equipment";
import { SigilText } from "@/components/ui/SigilText";
import { HomebrewCreatureWorkspace } from "@/components/homebrew/HomebrewCreatureWorkspace";
import {
  buildTrailAbilitiesByNex,
  createEmptyTrailMilestones,
  extractTrailMilestoneMap,
  getTrailMilestoneSpecs,
  type TrailMilestoneMap,
} from "@/lib/homebrew-helpers";
import {
  Badge,
  Button,
  Card,
  Input,
  Select,
  Textarea,
} from "@/components/ui/primitives";

const HB_LABEL_CLS =
  "text-[11px] font-mono uppercase tracking-wider text-[var(--text-body)] mb-1 block";

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className={HB_LABEL_CLS}>{children}</label>;
}

type HomebrewTab =
  | "rituais"
  | "armas"
  | "itens"
  | "poderes"
  | "trilhas"
  | "origens"
  | "ameacas";

const ELEMENTS: ParanormalElement[] = [
  "Sangue",
  "Morte",
  "Conhecimento",
  "Energia",
  "Medo",
];

export default function HomebrewPage() {
  const {
    homebrew,
    threats,
    addHomebrewWeapon,
    updateHomebrewWeapon,
    deleteHomebrewWeapon,
    addHomebrewItem,
    updateHomebrewItem,
    deleteHomebrewItem,
    addHomebrewRitual,
    updateHomebrewRitual,
    deleteHomebrewRitual,
    addHomebrewOrigin,
    updateHomebrewOrigin,
    deleteHomebrewOrigin,
    addHomebrewTrail,
    updateHomebrewTrail,
    deleteHomebrewTrail,
    addHomebrewPower,
    updateHomebrewPower,
    deleteHomebrewPower,
    importHomebrewPackage,
  } = useAppStore();

  const importRef = useRef<HTMLInputElement>(null);
  const formTopRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<HomebrewTab>("rituais");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);

  const notify = (msg: string, variant: "success" | "info" | "warning" | "error" = "success") => {
    pushAppToast({ title: msg, variant });
  };

  const scrollToForm = () => {
    formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Trail state (todos os 4 marcos de NEX ou estágios de Sobrevivente)
  const [trName, setTrName] = useState("");
  const [trClass, setTrClass] = useState<AgentClassId>("combatente");
  const [trDesc, setTrDesc] = useState("");
  const [trMilestones, setTrMilestones] = useState<TrailMilestoneMap>(() =>
    createEmptyTrailMilestones("combatente")
  );

  // Power state
  const [pName, setPName] = useState("");
  const [pCat, setPCat] = useState<PowerCategory>("paranormal");
  const [pClass, setPClass] = useState<"" | AgentClassId>("");
  const [pElement, setPElement] = useState<"" | ParanormalElement>("Sangue");
  const [pPe, setPPe] = useState(0);
  const [pDesc, setPDesc] = useState("");
  const [pAffinity, setPAffinity] = useState("");

  // Weapon state
  const [wName, setWName] = useState("");
  const [wSubtype, setWSubtype] = useState<"Corpo a corpo" | "Disparo" | "Fogo" | "Arremesso">("Corpo a corpo");
  const [wGrip, setWGrip] = useState("Uma mão");
  const [wAutomatic, setWAutomatic] = useState(false);
  const [wDamage, setWDamage] = useState("2d8");
  const [wType, setWType] = useState("Corte");
  const [wCat, setWCat] = useState<ItemCategory>(1);
  const [wSpaces, setWSpaces] = useState(1);
  const [wDesc, setWDesc] = useState("");

  // Item state
  const [iName, setIName] = useState("");
  const [iType, setIType] = useState<ItemCategoryType>("operacional");
  const [iProtClass, setIProtClass] = useState<"Leve" | "Pesada" | "Escudo">("Leve");
  const [iAmmoSubtype, setIAmmoSubtype] = useState("Balas Curtas");
  const [iCat, setICat] = useState<ItemCategory>(1);
  const [iSpaces, setISpaces] = useState(1);
  const [iDef, setIDef] = useState(0);
  const [iCarry, setICarry] = useState(0);
  const [iDesc, setIDesc] = useState("");

  // Ritual state
  const [rName, setRName] = useState("");
  const [rElement, setRElement] = useState<ParanormalElement>("Energia");
  const [rCircle, setRCircle] = useState<1 | 2 | 3 | 4>(1);
  const [rPe, setRPe] = useState(1);
  const [rExec, setRExec] = useState("Padrão");
  const [rRange, setRRange] = useState("Curto");
  const [rTarget, setRTarget] = useState("1 ser");
  const [rDuration, setRDuration] = useState("Instantânea");
  const [rResist, setRResist] = useState("Fortitude parcial");
  const [rDesc, setRDesc] = useState("");
  const [rDiscente, setRDiscente] = useState("");
  const [rVerdadeira, setRVerdadeira] = useState("");
  const [rNormalDmg, setRNormalDmg] = useState("");
  const [rNormalDmgType, setRNormalDmgType] = useState("");
  const [rDiscenteDmg, setRDiscenteDmg] = useState("");
  const [rDiscenteDmgType, setRDiscenteDmgType] = useState("");
  const [rVerdadeiroDmg, setRVerdadeiroDmg] = useState("");
  const [rVerdadeiroDmgType, setRVerdadeiroDmgType] = useState("");
  const [rHalfOnResist, setRHalfOnResist] = useState(false);

  // Origin state
  const [oName, setOName] = useState("");
  const [oSkill1, setOSkill1] = useState<SkillKey>("investigacao");
  const [oSkill2, setOSkill2] = useState<SkillKey>("ocultismo");
  const [oPowerName, setOPowerName] = useState("");
  const [oPowerDesc, setOPowerDesc] = useState("");
  const [oDesc, setODesc] = useState("");

  const homebrewThreats = threats.filter(
    (t) => t.isHomebrew || t.source === "homebrew"
  );
  const homebrewTrails = homebrew.trails ?? [];
  const homebrewPowers = homebrew.powers ?? [];

  const resetRitualForm = () => {
    setEditingId(null);
    setRName("");
    setRElement("Energia");
    setRCircle(1);
    setRPe(1);
    setRExec("Padrão");
    setRRange("Curto");
    setRTarget("1 ser");
    setRDuration("Instantânea");
    setRResist("Fortitude parcial");
    setRDesc("");
    setRDiscente("");
    setRVerdadeira("");
    setRNormalDmg("");
    setRNormalDmgType("");
    setRDiscenteDmg("");
    setRDiscenteDmgType("");
    setRVerdadeiroDmg("");
    setRVerdadeiroDmgType("");
    setRHalfOnResist(false);
  };

  const startEditRitual = (r: AgentRitual) => {
    setEditingId(r.id);
    setRName(r.name);
    setRElement(r.element);
    setRCircle(r.circle);
    setRPe(r.peCost ?? 1);
    setRExec(r.execution);
    setRRange(r.range);
    setRTarget(r.target);
    setRDuration(r.duration);
    setRResist(r.resistance);
    setRDesc(r.description);
    setRDiscente(r.discente ?? "");
    setRVerdadeira(r.verdadeira ?? "");
    setRNormalDmg(r.damageByVersion?.normal?.damage ?? "");
    setRNormalDmgType(r.damageByVersion?.normal?.damageType ?? "");
    setRDiscenteDmg(r.damageByVersion?.discente?.damage ?? "");
    setRDiscenteDmgType(r.damageByVersion?.discente?.damageType ?? "");
    setRVerdadeiroDmg(r.damageByVersion?.verdadeiro?.damage ?? "");
    setRVerdadeiroDmgType(r.damageByVersion?.verdadeiro?.damageType ?? "");
    setRHalfOnResist(
      Boolean(
        r.damageByVersion?.normal?.halfOnResist ??
        r.damageByVersion?.discente?.halfOnResist ??
        r.damageByVersion?.verdadeiro?.halfOnResist
      )
    );
    scrollToForm();
  };

  const resetWeaponForm = () => {
    setEditingId(null);
    setWName("");
    setWSubtype("Corpo a corpo");
    setWGrip("Uma mão");
    setWAutomatic(false);
    setWDamage("2d8");
    setWType("Corte");
    setWCat(1);
    setWSpaces(1);
    setWDesc("");
  };

  const startEditWeapon = (w: InventoryItem) => {
    setEditingId(w.id);
    setWName(w.name);
    setWSubtype(w.weaponSubtype ?? "Corpo a corpo");
    setWGrip(w.weaponGrip ?? "Uma mão");
    setWAutomatic(Boolean(w.isAutomatic));
    setWDamage(w.damageFormula ?? "2d8");
    setWType(w.damageType ?? "Corte");
    setWCat(w.category);
    setWSpaces(w.spaces);
    setWDesc(w.description);
    scrollToForm();
  };

  const resetItemForm = () => {
    setEditingId(null);
    setIName("");
    setIType("operacional");
    setIProtClass("Leve");
    setIAmmoSubtype("Balas Curtas");
    setICat(1);
    setISpaces(1);
    setIDef(0);
    setICarry(0);
    setIDesc("");
  };

  const startEditItem = (item: InventoryItem) => {
    setEditingId(item.id);
    setIName(item.name);
    setIType(
      ITEM_CATEGORY_META.some((c) => c.key === item.type && c.key !== "arma")
        ? (item.type as ItemCategoryType)
        : "operacional"
    );
    setIProtClass(item.protectionClass ?? (item.isShield ? "Escudo" : "Leve"));
    setIAmmoSubtype(item.subtype ?? "Balas Curtas");
    setICat(item.category);
    setISpaces(item.spaces);
    setIDef(item.defenseBonus ?? 0);
    setICarry(item.carryBonus ?? 0);
    setIDesc(item.description);
    scrollToForm();
  };

  const resetPowerForm = () => {
    setEditingId(null);
    setPName("");
    setPCat("paranormal");
    setPClass("");
    setPElement("Sangue");
    setPPe(0);
    setPDesc("");
    setPAffinity("");
  };

  const startEditPower = (pw: PowerDefinition) => {
    setEditingId(pw.id);
    setPName(pw.name);
    setPCat(pw.category);
    setPClass(pw.classId ?? "");
    setPElement(pw.element ?? "Sangue");
    setPPe(pw.peCost);
    setPDesc(pw.description);
    setPAffinity(pw.affinityDescription ?? "");
    scrollToForm();
  };

  const resetTrailForm = () => {
    setEditingId(null);
    setTrName("");
    setTrClass("combatente");
    setTrDesc("");
    setTrMilestones(createEmptyTrailMilestones("combatente"));
  };

  const startEditTrail = (tr: TrailDefinition) => {
    setEditingId(tr.id);
    setTrName(tr.name);
    setTrClass(tr.classId);
    setTrDesc(tr.description);
    setTrMilestones(extractTrailMilestoneMap(tr));
    scrollToForm();
  };

  const resetOriginForm = () => {
    setEditingId(null);
    setOName("");
    setOSkill1("investigacao");
    setOSkill2("ocultismo");
    setOPowerName("");
    setOPowerDesc("");
    setODesc("");
  };

  const startEditOrigin = (o: OriginDefinition) => {
    setEditingId(o.id);
    setOName(o.name);
    setOSkill1(o.trainedSkills[0] ?? "investigacao");
    setOSkill2(o.trainedSkills[1] ?? o.trainedSkills[0] ?? "ocultismo");
    setOPowerName(o.powerName);
    setOPowerDesc(o.powerDescription);
    setODesc(o.description);
    scrollToForm();
  };

  const handleTabChange = (nextTab: HomebrewTab) => {
    if (nextTab === tab) return;
    setEditingId(null);
    setTab(nextTab);
  };

  const handleExportHomebrew = () => {
    const payload = {
      ...homebrew,
      threats: homebrewThreats,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cris-homebrew-pack.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportHomebrew = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      importHomebrewPackage(parsed);
      notify("Pacote Homebrew importado e integrado com sucesso!");
    } catch {
      notify("Arquivo JSON inválido para pacote Homebrew.");
    } finally {
      e.target.value = "";
    }
  };

  const tabs: { id: HomebrewTab; label: string; icon: React.ReactNode; count: number }[] = [
    { id: "rituais", label: "Rituais", icon: <Flame className="h-3.5 w-3.5" />, count: homebrew.rituals.length },
    { id: "poderes", label: "Poderes", icon: <Zap className="h-3.5 w-3.5" />, count: homebrewPowers.length },
    { id: "trilhas", label: "Trilhas", icon: <Compass className="h-3.5 w-3.5" />, count: homebrewTrails.length },
    { id: "origens", label: "Origens", icon: <BookOpen className="h-3.5 w-3.5" />, count: homebrew.origins.length },
    { id: "armas", label: "Armas", icon: <Swords className="h-3.5 w-3.5" />, count: homebrew.weapons.length },
    { id: "itens", label: "Itens", icon: <Backpack className="h-3.5 w-3.5" />, count: homebrew.items.length },
    { id: "ameacas", label: "Ameaças", icon: <Skull className="h-3.5 w-3.5" />, count: homebrewThreats.length },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#22222A] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8E8E9E]">
            Oficina da Ordo Realitas
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F5] mt-1 flex items-center gap-2.5">
            <FlaskConical className="h-5 w-5 text-[#A1A1AA]" />
            <SigilText text="Homebrew Customizado" />
          </h1>
          <p className="text-xs text-[#8E8E9E] mt-1">
            Crie, exporte e importe Origens, Trilhas, Poderes, Rituais, Equipamentos e Ameaças integrados à ficha.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={importRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportHomebrew}
            className="hidden"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => importRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" /> Importar JSON
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportHomebrew}>
            <Download className="h-3.5 w-3.5" /> Exportar JSON
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div
        ref={formTopRef}
        className="flex flex-nowrap sm:flex-wrap gap-1.5 overflow-x-auto vera-no-scrollbar border-b border-[#22222A] pb-3"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => handleTabChange(t.id)}
            className={cn(
              "inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors touch-manipulation",
              tab === t.id
                ? "border-[#F4F4F5] bg-[#16161C] text-[#F4F4F5]"
                : "border-[#22222A] bg-[#101014] text-[#8E8E9E] hover:text-[#D4D4D8]"
            )}
          >
            {t.icon}
            {t.label}
            <span className="rounded-sm bg-[#1A1A22] px-1.5 font-mono text-[10px] text-[#A1A1AA] tabular-nums">
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* RITUAIS HOMEBREW */}
      {tab === "rituais" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-semibold text-zinc-100">
                {editingId ? "Editar Ritual Homebrew" : "Criar Ritual Homebrew"}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetRitualForm}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-[#292932] bg-[#1B1B21] px-2 py-1 text-[11px] text-[#9A9AA6] hover:text-[#ECECEF]"
                >
                  <X className="h-3 w-3" /> Cancelar
                </button>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!rName.trim()) return;
                const dmgByVersion: {
                  normal?: { damage: string; damageType?: string; halfOnResist?: boolean };
                  discente?: { damage: string; damageType?: string; halfOnResist?: boolean };
                  verdadeiro?: { damage: string; damageType?: string; halfOnResist?: boolean };
                } = {};
                if (rNormalDmg.trim()) {
                  dmgByVersion.normal = {
                    damage: rNormalDmg.trim(),
                    damageType: rNormalDmgType.trim() || rElement,
                    halfOnResist: rHalfOnResist,
                  };
                }
                if (rDiscenteDmg.trim()) {
                  dmgByVersion.discente = {
                    damage: rDiscenteDmg.trim(),
                    damageType: rDiscenteDmgType.trim() || rElement,
                    halfOnResist: rHalfOnResist,
                  };
                }
                if (rVerdadeiroDmg.trim()) {
                  dmgByVersion.verdadeiro = {
                    damage: rVerdadeiroDmg.trim(),
                    damageType: rVerdadeiroDmgType.trim() || rElement,
                    halfOnResist: rHalfOnResist,
                  };
                }
                const hasDmg =
                  Boolean(dmgByVersion.normal) ||
                  Boolean(dmgByVersion.discente) ||
                  Boolean(dmgByVersion.verdadeiro);

                const payload: AgentRitual = {
                  id: editingId ?? generateId("hb-rit"),
                  name: rName.trim(),
                  element: rElement,
                  circle: rCircle,
                  peCost: rPe,
                  execution: rExec,
                  range: rRange,
                  target: rTarget,
                  duration: rDuration,
                  resistance: rResist,
                  description: rDesc.trim(),
                  discente: rDiscente.trim() || undefined,
                  discenteCost: rDiscente.trim() ? rPe + 2 : undefined,
                  verdadeira: rVerdadeira.trim() || undefined,
                  verdadeiraCost: rVerdadeira.trim() ? rPe + 5 : undefined,
                  damageByVersion: hasDmg ? dmgByVersion : undefined,
                  source: "homebrew",
                };

                if (editingId) {
                  updateHomebrewRitual(payload);
                  resetRitualForm();
                  notify("Alterações salvas");
                } else {
                  addHomebrewRitual(payload);
                  resetRitualForm();
                  notify("Ritual Homebrew salvo e integrado à Ficha!");
                }
              }}
              className="space-y-3"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <FieldLabel>Nome do Ritual *</FieldLabel>
                  <Input
                    required
                    placeholder="Ex.: Descarga de Éter"
                    value={rName}
                    onChange={(e) => setRName(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Elemento</FieldLabel>
                  <Select
                    value={rElement}
                    onChange={(e) =>
                      setRElement(e.target.value as ParanormalElement)
                    }
                  >
                    {ELEMENTS.map((el) => (
                      <option key={el} value={el}>
                        {el}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <FieldLabel>Círculo</FieldLabel>
                  <Select
                    value={rCircle}
                    onChange={(e) =>
                      setRCircle(Number(e.target.value) as 1 | 2 | 3 | 4)
                    }
                  >
                    {[1, 2, 3, 4].map((c) => (
                      <option key={c} value={c}>
                        {c}º Círculo
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <FieldLabel>Custo em PE</FieldLabel>
                  <Input
                    type="number"
                    min={1}
                    placeholder="Ex.: 1"
                    value={rPe}
                    onChange={(e) => setRPe(Number(e.target.value) || 1)}
                    className="font-mono"
                  />
                </div>
                <div>
                  <FieldLabel>Execução</FieldLabel>
                  <Input
                    placeholder="Padrão, Movimento, Completa..."
                    value={rExec}
                    onChange={(e) => setRExec(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Alcance</FieldLabel>
                  <Input
                    placeholder="Toque, Curto, Médio, Longo..."
                    value={rRange}
                    onChange={(e) => setRRange(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Alvo</FieldLabel>
                  <Input
                    placeholder="1 ser, área, objeto..."
                    value={rTarget}
                    onChange={(e) => setRTarget(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Duração</FieldLabel>
                  <Input
                    placeholder="Instantânea, Cena, Sustentada..."
                    value={rDuration}
                    onChange={(e) => setRDuration(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Resistência</FieldLabel>
                <Input
                  placeholder="Ex.: Fortitude parcial, Vontade reduz à metade..."
                  value={rResist}
                  onChange={(e) => setRResist(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel>Efeito Normal *</FieldLabel>
                <Textarea
                  rows={3}
                  placeholder="Descreva o efeito base do ritual..."
                  value={rDesc}
                  onChange={(e) => setRDesc(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel>Versão Discente (opcional)</FieldLabel>
                <Textarea
                  rows={2}
                  placeholder="Alterações ao gastar PE extra na versão Discente..."
                  value={rDiscente}
                  onChange={(e) => setRDiscente(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel>Versão Verdadeira (opcional)</FieldLabel>
                <Textarea
                  rows={2}
                  placeholder="Alterações ao gastar PE extra na versão Verdadeira..."
                  value={rVerdadeira}
                  onChange={(e) => setRVerdadeira(e.target.value)}
                />
              </div>
              <div className="rounded-[3px] border border-[#292932] bg-[#101014] p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                    Dano por Versão (opcional)
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-[#9A9AA6] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rHalfOnResist}
                      onChange={(e) => setRHalfOnResist(e.target.checked)}
                    />
                    <span>Metade se resistir</span>
                  </label>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div>
                    <FieldLabel>Dano Normal (Fórmula)</FieldLabel>
                    <Input
                      placeholder="Ex.: 2d8+2"
                      value={rNormalDmg}
                      onChange={(e) => setRNormalDmg(e.target.value)}
                      className="h-8 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <FieldLabel>Dano Normal (Tipo)</FieldLabel>
                    <Input
                      placeholder={`Padrão: ${rElement}`}
                      value={rNormalDmgType}
                      onChange={(e) => setRNormalDmgType(e.target.value)}
                      className="h-8 text-xs"
                    />
                  </div>
                  <div>
                    <FieldLabel>Dano Discente (Fórmula)</FieldLabel>
                    <Input
                      placeholder="Ex.: 4d8+4"
                      value={rDiscenteDmg}
                      onChange={(e) => setRDiscenteDmg(e.target.value)}
                      className="h-8 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <FieldLabel>Dano Discente (Tipo)</FieldLabel>
                    <Input
                      placeholder={`Padrão: ${rElement}`}
                      value={rDiscenteDmgType}
                      onChange={(e) => setRDiscenteDmgType(e.target.value)}
                      className="h-8 text-xs"
                    />
                  </div>
                  <div>
                    <FieldLabel>Dano Verdadeiro (Fórmula)</FieldLabel>
                    <Input
                      placeholder="Ex.: 8d8+8"
                      value={rVerdadeiroDmg}
                      onChange={(e) => setRVerdadeiroDmg(e.target.value)}
                      className="h-8 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <FieldLabel>Dano Verdadeiro (Tipo)</FieldLabel>
                    <Input
                      placeholder={`Padrão: ${rElement}`}
                      value={rVerdadeiroDmgType}
                      onChange={(e) => setRVerdadeiroDmgType(e.target.value)}
                      className="h-8 text-xs"
                    />
                  </div>
                </div>
              </div>
              <Button type="submit" variant="primary" className="w-full">
                {editingId ? (
                  <>
                    <Check className="h-4 w-4" /> Salvar Alterações
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" /> Salvar Ritual Homebrew
                  </>
                )}
              </Button>
            </form>
          </Card>

          <div className="space-y-3">
            {/* Prévia ao vivo (recolhível no mobile, sempre visível no desktop) */}
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setMobilePreviewOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400 hover:text-zinc-200 lg:pointer-events-none"
              >
                <Eye className="h-3 w-3" /> Prévia ao vivo
                <span className="lg:hidden text-[10px] underline">
                  ({mobilePreviewOpen ? "ocultar" : "mostrar"})
                </span>
              </button>
              <div className={cn(!mobilePreviewOpen && "hidden lg:block")}>
                <Card className={cn("p-4 space-y-1.5 border-l-[3px]", ELEMENT_STYLES[rElement].borderLeft)}>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-display font-semibold text-sm text-zinc-100">
                      {rName.trim() || "Nome do Ritual"}
                    </span>
                    <span className={cn("rounded border px-1.5 py-0.5 font-mono text-[10px]", ELEMENT_STYLES[rElement].badge)}>
                      {rElement}
                    </span>
                    <Badge className="font-mono text-[10px]">
                      {rCircle}ºC • {rPe} PE
                    </Badge>
                  </div>
                  <p className="font-mono text-[11px] text-zinc-400">
                    {rExec} · {rRange} · {rTarget} · {rDuration}
                  </p>
                  <p className="text-xs text-zinc-300 line-clamp-3">
                    {rDesc.trim() || "O efeito normal do ritual aparecerá aqui em tempo real..."}
                  </p>
                </Card>
              </div>
            </div>

            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Rituais Salvos ({homebrew.rituals.length})
            </h2>
            {homebrew.rituals.length === 0 ? (
              <Card className="p-8 text-center border-dashed text-xs text-zinc-500">
                Nenhum ritual homebrew criado ainda.
              </Card>
            ) : (
              homebrew.rituals.map((r) => {
                const st = ELEMENT_STYLES[r.element];
                const isEditing = editingId === r.id;
                return (
                  <Card
                    key={r.id}
                    className={cn(
                      "p-4 space-y-1.5",
                      st.border,
                      isEditing && "ring-1 ring-[#ECECEF]"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap min-w-0">
                        <span className="font-semibold text-sm text-zinc-100">
                          {r.name}
                        </span>
                        <span className={cn("rounded border px-1.5 py-0.5 text-[10px]", st.badge)}>
                          {r.element}
                        </span>
                        <Badge className="font-mono text-[10px]">
                          {r.circle}ºC • {r.peCost} PE
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            addHomebrewRitual({
                              ...r,
                              id: generateId("hb-rit"),
                              name: `${r.name} (Cópia)`,
                            });
                            notify(`Ritual "${r.name}" duplicado`);
                          }}
                          title="Duplicar ritual"
                          aria-label={`Duplicar ritual ${r.name}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-400 hover:bg-[#1B1B21] hover:text-zinc-100 transition-colors"
                        >
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditRitual(r)}
                          title="Editar ritual"
                          aria-label={`Editar ritual ${r.name}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-400 hover:bg-[#1B1B21] hover:text-zinc-100 transition-colors"
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (editingId === r.id) resetRitualForm();
                            deleteHomebrewRitual(r.id);
                          }}
                          title="Excluir ritual"
                          aria-label={`Excluir ritual ${r.name}`}
                          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-500 hover:bg-[#1B1B21] hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-zinc-400">{r.description}</p>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ARMAS HOMEBREW */}
      {tab === "armas" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-semibold text-zinc-100">
                {editingId ? "Editar Arma Homebrew" : "Criar Arma Homebrew"}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetWeaponForm}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-[#292932] bg-[#1B1B21] px-2 py-1 text-[11px] text-[#9A9AA6] hover:text-[#ECECEF]"
                >
                  <X className="h-3 w-3" /> Cancelar
                </button>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!wName.trim()) return;
                const existing = editingId
                  ? homebrew.weapons.find((w) => w.id === editingId)
                  : undefined;
                const payload: InventoryItem = {
                  ...(existing ?? {}),
                  id: editingId ?? generateId("hb-wpn"),
                  name: wName.trim(),
                  type: "arma",
                  category: wCat,
                  spaces: wSpaces,
                  quantity: existing?.quantity ?? 1,
                  equipped: existing?.equipped ?? false,
                  weaponSubtype: wSubtype,
                  weaponGrip: wGrip,
                  weaponRange:
                    wSubtype === "Corpo a corpo" ? "Corpo a Corpo" : "Curto",
                  skill:
                    wSubtype === "Fogo" || wSubtype === "Disparo"
                      ? "pontaria"
                      : "luta",
                  isAutomatic: wSubtype === "Fogo" ? wAutomatic : false,
                  damageFormula: wDamage,
                  damageType: wType,
                  description: wDesc.trim() || `Dano ${wDamage} (${wType})`,
                  source: "homebrew",
                };
                if (editingId) {
                  updateHomebrewWeapon(payload);
                  resetWeaponForm();
                  notify("Alterações salvas");
                } else {
                  addHomebrewWeapon(payload);
                  resetWeaponForm();
                  notify("Arma Homebrew adicionada ao catálogo de Inventário!");
                }
              }}
              className="space-y-3"
            >
              <div>
                <FieldLabel>Nome da Arma *</FieldLabel>
                <Input
                  required
                  placeholder="Ex.: Katana Amaldiçoada"
                  value={wName}
                  onChange={(e) => setWName(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Subtipo da Arma</FieldLabel>
                  <Select
                    aria-label="Subtipo da arma"
                    value={wSubtype}
                    onChange={(e) => {
                      const next = e.target.value as
                        | "Corpo a corpo"
                        | "Disparo"
                        | "Fogo"
                        | "Arremesso";
                      setWSubtype(next);
                      if (next !== "Fogo") setWAutomatic(false);
                    }}
                  >
                    <option value="Corpo a corpo">Corpo a Corpo</option>
                    <option value="Disparo">Disparo (Arco/Besta)</option>
                    <option value="Fogo">Arma de Fogo</option>
                    <option value="Arremesso">Arremesso</option>
                  </Select>
                </div>
                <div>
                  <FieldLabel>Empunhadura</FieldLabel>
                  <Select
                    aria-label="Empunhadura da arma"
                    value={wGrip}
                    onChange={(e) => setWGrip(e.target.value)}
                  >
                    <option value="Leve">Leve</option>
                    <option value="Uma mão">Uma mão</option>
                    <option value="Duas mãos">Duas mãos</option>
                  </Select>
                </div>
              </div>
              {wSubtype === "Fogo" && (
                <label className="flex items-center gap-2 rounded-[3px] border border-[#292932] bg-[#101014] px-3 py-2 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wAutomatic}
                    onChange={(e) => setWAutomatic(e.target.checked)}
                    className="rounded-[2px]"
                  />
                  Arma Automática (permite rajada e modificação Compensador)
                </label>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Dano</FieldLabel>
                  <Input
                    placeholder="Ex.: 2d8"
                    value={wDamage}
                    onChange={(e) => setWDamage(e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div>
                  <FieldLabel>Tipo de Dano</FieldLabel>
                  <Input
                    placeholder="Corte, Balístico, Impacto..."
                    value={wType}
                    onChange={(e) => setWType(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Categoria</FieldLabel>
                  <Select
                    value={wCat}
                    onChange={(e) =>
                      setWCat(Number(e.target.value) as ItemCategory)
                    }
                  >
                    {[0, 1, 2, 3, 4].map((c) => (
                      <option key={c} value={c}>
                        Categoria {c}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <FieldLabel>Espaços</FieldLabel>
                  <Input
                    type="number"
                    min={0}
                    step="0.5"
                    placeholder="Ex.: 1"
                    value={wSpaces}
                    onChange={(e) => setWSpaces(Number(e.target.value) || 0)}
                    className="font-mono"
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Descrição e Propriedades</FieldLabel>
                <Textarea
                  rows={3}
                  placeholder="Descrição, maldições e propriedades especiais..."
                  value={wDesc}
                  onChange={(e) => setWDesc(e.target.value)}
                />
              </div>
              <Button type="submit" variant="primary" className="w-full">
                {editingId ? (
                  <>
                    <Check className="h-4 w-4" /> Salvar Alterações
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" /> Salvar Arma Homebrew
                  </>
                )}
              </Button>
            </form>
          </Card>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setMobilePreviewOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400 hover:text-zinc-200 lg:pointer-events-none"
              >
                <Eye className="h-3 w-3" /> Prévia ao vivo
                <span className="lg:hidden text-[10px] underline">
                  ({mobilePreviewOpen ? "ocultar" : "mostrar"})
                </span>
              </button>
              <div className={cn(!mobilePreviewOpen && "hidden lg:block")}>
                <Card className="p-4 space-y-1">
                  <p className="font-display text-sm font-semibold text-zinc-100">
                    {wName.trim() || "Nome da Arma"}
                  </p>
                  <p className="font-mono text-xs text-purple-300">
                    {wSubtype}
                    {wSubtype === "Fogo" && wAutomatic ? " (Automática)" : ""} • {wGrip} • {wDamage || "1d6"} ({wType || "Corte"}) • Cat {wCat} • {wSpaces} esp.
                  </p>
                  <p className="text-xs text-zinc-400">
                    {wDesc.trim() || "A descrição e propriedades especiais aparecerão aqui..."}
                  </p>
                </Card>
              </div>
            </div>

            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Armas Salvas ({homebrew.weapons.length})
            </h2>
            {homebrew.weapons.length === 0 ? (
              <Card className="p-8 text-center border-dashed text-xs text-zinc-500">
                Nenhuma arma homebrew criada ainda.
              </Card>
            ) : (
              homebrew.weapons.map((w) => (
                <Card
                  key={w.id}
                  className={cn(
                    "p-4 flex items-start justify-between gap-2",
                    editingId === w.id && "ring-1 ring-[#ECECEF]"
                  )}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-100">{w.name}</p>
                    <p className="font-mono text-xs text-purple-300 mt-0.5">
                      {w.weaponSubtype ?? "Corpo a corpo"}
                      {w.isAutomatic ? " (Automática)" : ""} • {w.damageFormula} ({w.damageType}) • Cat {w.category} • {w.spaces} esp.
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">{w.description}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        addHomebrewWeapon({
                          ...w,
                          id: generateId("hb-wpn"),
                          name: `${w.name} (Cópia)`,
                        });
                        notify(`Arma "${w.name}" duplicada`);
                      }}
                      title="Duplicar arma"
                      aria-label={`Duplicar arma ${w.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-400 hover:bg-[#1B1B21] hover:text-zinc-100 transition-colors"
                    >
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditWeapon(w)}
                      title="Editar arma"
                      aria-label={`Editar arma ${w.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-400 hover:bg-[#1B1B21] hover:text-zinc-100 transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingId === w.id) resetWeaponForm();
                        deleteHomebrewWeapon(w.id);
                      }}
                      title="Excluir arma"
                      aria-label={`Excluir arma ${w.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-500 hover:bg-[#1B1B21] hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* ITENS HOMEBREW */}
      {tab === "itens" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-semibold text-zinc-100">
                {editingId
                  ? "Editar Item / Equipamento Homebrew"
                  : "Criar Item / Equipamento Homebrew"}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetItemForm}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-[#292932] bg-[#1B1B21] px-2 py-1 text-[11px] text-[#9A9AA6] hover:text-[#ECECEF]"
                >
                  <X className="h-3 w-3" /> Cancelar
                </button>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!iName.trim()) return;
                const existing = editingId
                  ? homebrew.items.find((it) => it.id === editingId)
                  : undefined;
                const payload: InventoryItem = {
                  ...(existing ?? {}),
                  id: editingId ?? generateId("hb-item"),
                  name: iName.trim(),
                  type: iType,
                  category: iCat,
                  spaces: iSpaces,
                  quantity: existing?.quantity ?? 1,
                  equipped: existing?.equipped ?? false,
                  protectionClass: iType === "protecao" ? iProtClass : undefined,
                  isShield: iType === "protecao" ? iProtClass === "Escudo" : undefined,
                  subtype: iType === "municao" ? iAmmoSubtype : existing?.subtype,
                  defenseBonus: iDef || undefined,
                  carryBonus: iCarry || undefined,
                  description: iDesc.trim(),
                  source: "homebrew",
                };
                if (editingId) {
                  updateHomebrewItem(payload);
                  resetItemForm();
                  notify("Alterações salvas");
                } else {
                  addHomebrewItem(payload);
                  resetItemForm();
                  notify("Item Homebrew salvo!");
                }
              }}
              className="space-y-3"
            >
              <div>
                <FieldLabel>Nome do Item *</FieldLabel>
                <Input
                  required
                  placeholder="Ex.: Colete Tático Reforçado"
                  value={iName}
                  onChange={(e) => setIName(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel>Tipo de Equipamento</FieldLabel>
                <Select
                  value={iType}
                  onChange={(e) => setIType(e.target.value as ItemCategoryType)}
                >
                  {ITEM_CATEGORY_META.filter((c) => c.key !== "arma").map((cat) => (
                    <option key={cat.key} value={cat.key}>
                      {cat.label}
                    </option>
                  ))}
                </Select>
              </div>
              {iType === "protecao" && (
                <div>
                  <FieldLabel>Subtipo da Proteção</FieldLabel>
                  <Select
                    aria-label="Subtipo da proteção"
                    value={iProtClass}
                    onChange={(e) =>
                      setIProtClass(e.target.value as "Leve" | "Pesada" | "Escudo")
                    }
                  >
                    <option value="Leve">Proteção Leve</option>
                    <option value="Pesada">Proteção Pesada</option>
                    <option value="Escudo">Escudo</option>
                  </Select>
                </div>
              )}
              {iType === "municao" && (
                <div>
                  <FieldLabel>Subtipo de Munição</FieldLabel>
                  <Select
                    aria-label="Subtipo de munição"
                    value={iAmmoSubtype}
                    onChange={(e) => setIAmmoSubtype(e.target.value)}
                  >
                    <option value="Balas Curtas">Balas Curtas</option>
                    <option value="Balas Longas">Balas Longas</option>
                    <option value="Cartuchos">Cartuchos</option>
                    <option value="Flechas">Flechas / Virotes</option>
                    <option value="Combustível">Combustível</option>
                    <option value="Foguete">Foguete</option>
                    <option value="Outro">Outro</option>
                  </Select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Categoria</FieldLabel>
                  <Select
                    value={iCat}
                    onChange={(e) =>
                      setICat(Number(e.target.value) as ItemCategory)
                    }
                  >
                    {[0, 1, 2, 3, 4].map((c) => (
                      <option key={c} value={c}>
                        Categoria {c}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <FieldLabel>Espaços</FieldLabel>
                  <Input
                    type="number"
                    min={0}
                    step="0.5"
                    placeholder="Ex.: 1"
                    value={iSpaces}
                    onChange={(e) => setISpaces(Number(e.target.value) || 0)}
                    className="font-mono"
                  />
                </div>
                <div>
                  <FieldLabel>Bônus de Defesa</FieldLabel>
                  <Input
                    type="number"
                    min={0}
                    placeholder="Ex.: 0"
                    value={iDef}
                    onChange={(e) => setIDef(Number(e.target.value) || 0)}
                    className="font-mono"
                  />
                </div>
                <div>
                  <FieldLabel>Bônus de Carga</FieldLabel>
                  <Input
                    type="number"
                    min={0}
                    placeholder="Ex.: 0"
                    value={iCarry}
                    onChange={(e) => setICarry(Number(e.target.value) || 0)}
                    className="font-mono"
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Descrição e Efeito</FieldLabel>
                <Textarea
                  rows={3}
                  placeholder="Descreva o efeito e regras do item..."
                  value={iDesc}
                  onChange={(e) => setIDesc(e.target.value)}
                />
              </div>
              <Button type="submit" variant="primary" className="w-full">
                {editingId ? (
                  <>
                    <Check className="h-4 w-4" /> Salvar Alterações
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" /> Salvar Item Homebrew
                  </>
                )}
              </Button>
            </form>
          </Card>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setMobilePreviewOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400 hover:text-zinc-200 lg:pointer-events-none"
              >
                <Eye className="h-3 w-3" /> Prévia ao vivo
                <span className="lg:hidden text-[10px] underline">
                  ({mobilePreviewOpen ? "ocultar" : "mostrar"})
                </span>
              </button>
              <div className={cn(!mobilePreviewOpen && "hidden lg:block")}>
                <Card className="p-4 space-y-1">
                  <p className="font-display text-sm font-semibold text-zinc-100">
                    {iName.trim() || "Nome do Item"}
                  </p>
                  <p className="font-mono text-xs text-zinc-400">
                    {ITEM_CATEGORY_META.find((c) => c.key === iType)?.singular ?? iType}
                    {iType === "protecao" ? ` (${iProtClass})` : ""}
                    {iType === "municao" ? ` (${iAmmoSubtype})` : ""} • Cat {iCat} • {iSpaces} esp.
                    {iDef > 0 ? ` • +${iDef} Def` : ""}
                    {iCarry > 0 ? ` • +${iCarry} Carga` : ""}
                  </p>
                  <p className="text-xs text-zinc-400">
                    {iDesc.trim() || "Descrição e efeito do equipamento aparecerão aqui..."}
                  </p>
                </Card>
              </div>
            </div>

            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Itens Salvos ({homebrew.items.length})
            </h2>
            {homebrew.items.length === 0 ? (
              <Card className="p-8 text-center border-dashed text-xs text-zinc-500">
                Nenhum item homebrew criado ainda.
              </Card>
            ) : (
              homebrew.items.map((item) => (
                <Card
                  key={item.id}
                  className={cn(
                    "p-4 flex items-start justify-between gap-2",
                    editingId === item.id && "ring-1 ring-[#ECECEF]"
                  )}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-100">{item.name}</p>
                    <p className="font-mono text-xs text-zinc-400">
                      Cat {item.category} • {item.spaces} esp.
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">{item.description}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        addHomebrewItem({
                          ...item,
                          id: generateId("hb-item"),
                          name: `${item.name} (Cópia)`,
                        });
                        notify(`Item "${item.name}" duplicado`);
                      }}
                      title="Duplicar item"
                      aria-label={`Duplicar item ${item.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-400 hover:bg-[#1B1B21] hover:text-zinc-100 transition-colors"
                    >
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditItem(item)}
                      title="Editar item"
                      aria-label={`Editar item ${item.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-400 hover:bg-[#1B1B21] hover:text-zinc-100 transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingId === item.id) resetItemForm();
                        deleteHomebrewItem(item.id);
                      }}
                      title="Excluir item"
                      aria-label={`Excluir item ${item.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-500 hover:bg-[#1B1B21] hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* PODERES HOMEBREW */}
      {tab === "poderes" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-semibold text-zinc-100">
                {editingId
                  ? "Editar Poder Homebrew"
                  : "Criar Poder Homebrew (Classe / Geral / Paranormal)"}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetPowerForm}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-[#292932] bg-[#1B1B21] px-2 py-1 text-[11px] text-[#9A9AA6] hover:text-[#ECECEF]"
                >
                  <X className="h-3 w-3" /> Cancelar
                </button>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!pName.trim()) return;
                const payload: PowerDefinition = {
                  id: editingId ?? generateId("hb-pow"),
                  name: pName.trim(),
                  category: pCat,
                  classId: pCat === "classe" ? (pClass || "combatente") : undefined,
                  element: pCat === "paranormal" ? (pElement || "Sangue") : undefined,
                  peCost: pPe,
                  description: pDesc.trim(),
                  affinityDescription: pAffinity.trim() || undefined,
                  source: "homebrew",
                };
                if (editingId) {
                  updateHomebrewPower(payload);
                  resetPowerForm();
                  notify("Alterações salvas");
                } else {
                  addHomebrewPower(payload);
                  resetPowerForm();
                  notify("Poder Homebrew salvo e integrado à Ficha e ao Wizard!");
                }
              }}
              className="space-y-3"
            >
              <div>
                <FieldLabel>Nome do Poder *</FieldLabel>
                <Input
                  required
                  placeholder="Ex.: Sangue Fervente"
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <FieldLabel>Categoria</FieldLabel>
                  <Select
                    value={pCat}
                    onChange={(e) => setPCat(e.target.value as PowerCategory)}
                  >
                    <option value="paranormal">Paranormal</option>
                    <option value="classe">Classe</option>
                    <option value="geral">Geral</option>
                  </Select>
                </div>
                <div>
                  <FieldLabel>
                    {pCat === "paranormal"
                      ? "Elemento"
                      : pCat === "classe"
                      ? "Classe"
                      : "Restrição"}
                  </FieldLabel>
                  {pCat === "paranormal" ? (
                    <Select
                      value={pElement}
                      onChange={(e) =>
                        setPElement(e.target.value as "" | ParanormalElement)
                      }
                    >
                      {ELEMENTS.map((el) => (
                        <option key={el} value={el}>
                          {el}
                        </option>
                      ))}
                    </Select>
                  ) : pCat === "classe" ? (
                    <Select
                      value={pClass}
                      onChange={(e) =>
                        setPClass(e.target.value as "" | AgentClassId)
                      }
                    >
                      <option value="combatente">Combatente</option>
                      <option value="especialista">Especialista</option>
                      <option value="ocultista">Ocultista</option>
                      <option value="sobrevivente">Sobrevivente</option>
                    </Select>
                  ) : (
                    <div className="flex h-9 items-center justify-center rounded-[3px] border border-[#242432] bg-[#0D0D14] text-[11px] text-zinc-400">
                      Qualquer Classe
                    </div>
                  )}
                </div>
                <div>
                  <FieldLabel>Custo em PE</FieldLabel>
                  <Input
                    type="number"
                    min={0}
                    placeholder="Ex.: 2"
                    value={pPe}
                    onChange={(e) => setPPe(Number(e.target.value) || 0)}
                    className="font-mono"
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Descrição do Efeito *</FieldLabel>
                <Textarea
                  rows={3}
                  placeholder="Descreva o efeito mecânico do poder..."
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                />
              </div>
              {pCat === "paranormal" && (
                <div>
                  <FieldLabel>Efeito de Afinidade (NEX 50%+, opcional)</FieldLabel>
                  <Textarea
                    rows={2}
                    placeholder="Benefício adicional quando o agente possui Afinidade..."
                    value={pAffinity}
                    onChange={(e) => setPAffinity(e.target.value)}
                  />
                </div>
              )}
              <Button type="submit" variant="primary" className="w-full">
                {editingId ? (
                  <>
                    <Check className="h-4 w-4" /> Salvar Alterações
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" /> Salvar Poder Homebrew
                  </>
                )}
              </Button>
            </form>
          </Card>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setMobilePreviewOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400 hover:text-zinc-200 lg:pointer-events-none"
              >
                <Eye className="h-3 w-3" /> Prévia ao vivo
                <span className="lg:hidden text-[10px] underline">
                  ({mobilePreviewOpen ? "ocultar" : "mostrar"})
                </span>
              </button>
              <div className={cn(!mobilePreviewOpen && "hidden lg:block")}>
                <Card className="p-4 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="font-display text-sm font-semibold text-zinc-100">
                      {pName.trim() || "Nome do Poder"}
                    </p>
                    <Badge variant="outline" className="text-[10px] uppercase">
                      {pCat}
                    </Badge>
                    {pPe > 0 && (
                      <span className="font-mono text-xs text-yellow-400">
                        ({pPe} PE)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400">
                    {pDesc.trim() || "Descrição do poder aparecerá aqui..."}
                  </p>
                </Card>
              </div>
            </div>

            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Poderes Salvos ({homebrewPowers.length})
            </h2>
            {homebrewPowers.length === 0 ? (
              <Card className="p-8 text-center border-dashed text-xs text-zinc-500">
                Nenhum poder homebrew criado ainda.
              </Card>
            ) : (
              homebrewPowers.map((pw) => (
                <Card
                  key={pw.id}
                  className={cn(
                    "p-4 flex items-start justify-between gap-2",
                    editingId === pw.id && "ring-1 ring-[#ECECEF]"
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="text-sm font-semibold text-zinc-100">{pw.name}</p>
                      <Badge variant="outline" className="text-[10px] uppercase">
                        {pw.category}
                      </Badge>
                      {pw.peCost > 0 && (
                        <span className="font-mono text-xs text-yellow-400">
                          ({pw.peCost} PE)
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">{pw.description}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        addHomebrewPower({
                          ...pw,
                          id: generateId("hb-pow"),
                          name: `${pw.name} (Cópia)`,
                        });
                        notify(`Poder "${pw.name}" duplicado`);
                      }}
                      title="Duplicar poder"
                      aria-label={`Duplicar poder ${pw.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-400 hover:bg-[#1B1B21] hover:text-zinc-100 transition-colors"
                    >
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditPower(pw)}
                      title="Editar poder"
                      aria-label={`Editar poder ${pw.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-400 hover:bg-[#1B1B21] hover:text-zinc-100 transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingId === pw.id) resetPowerForm();
                        deleteHomebrewPower(pw.id);
                      }}
                      title="Excluir poder"
                      aria-label={`Excluir poder ${pw.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-500 hover:bg-[#1B1B21] hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* TRILHAS HOMEBREW */}
      {tab === "trilhas" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-semibold text-zinc-100">
                {editingId ? "Editar Trilha Homebrew" : "Criar Trilha Homebrew"}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetTrailForm}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-[#292932] bg-[#1B1B21] px-2 py-1 text-[11px] text-[#9A9AA6] hover:text-[#ECECEF]"
                >
                  <X className="h-3 w-3" /> Cancelar
                </button>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!trName.trim()) return;
                const specs = getTrailMilestoneSpecs(trClass);
                const firstSpec = specs[0];
                const builtAbilities = buildTrailAbilitiesByNex(
                  trClass,
                  trMilestones
                );
                const finalAbilities =
                  builtAbilities.length > 0
                    ? builtAbilities
                    : [
                        {
                          nex: firstSpec.nex,
                          name: `Habilidade (${firstSpec.label})`,
                          description: trDesc.trim(),
                        },
                      ];
                const payload: TrailDefinition = {
                  id: editingId ?? generateId("hb-trail"),
                  classId: trClass,
                  name: trName.trim(),
                  source: "homebrew",
                  description: trDesc.trim(),
                  abilitiesByNex: finalAbilities,
                };
                if (editingId) {
                  updateHomebrewTrail(payload);
                  resetTrailForm();
                  notify("Alterações salvas");
                } else {
                  addHomebrewTrail(payload);
                  resetTrailForm();
                  notify("Trilha Homebrew salva e disponível no Wizard e na Ficha!");
                }
              }}
              className="space-y-3.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Nome da Trilha *</FieldLabel>
                  <Input
                    required
                    placeholder="Ex.: Caçador de Relíquias"
                    value={trName}
                    onChange={(e) => setTrName(e.target.value)}
                  />
                </div>
                <div>
                  <FieldLabel>Classe</FieldLabel>
                  <Select
                    value={trClass}
                    onChange={(e) => {
                      const nextClass = e.target.value as AgentClassId;
                      setTrClass(nextClass);
                      setTrMilestones((prev) => {
                        const base = createEmptyTrailMilestones(nextClass);
                        for (const spec of getTrailMilestoneSpecs(nextClass)) {
                          if (prev[spec.nex]) base[spec.nex] = prev[spec.nex];
                        }
                        return base;
                      });
                    }}
                  >
                    <option value="combatente">Combatente</option>
                    <option value="especialista">Especialista</option>
                    <option value="ocultista">Ocultista</option>
                    <option value="sobrevivente">Sobrevivente</option>
                  </Select>
                </div>
              </div>
              <div>
                <FieldLabel>Descrição da Trilha</FieldLabel>
                <Textarea
                  rows={2}
                  placeholder="Conceito e papel tático da trilha..."
                  value={trDesc}
                  onChange={(e) => setTrDesc(e.target.value)}
                />
              </div>

              {/* Todos os marcos de NEX (10%, 40%, 65%, 99% ou Estágio 2/4) */}
              <div className="space-y-2.5 pt-1">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                  Habilidades por Marco ({trClass === "sobrevivente" ? "Estágios" : "NEX 10%, 40%, 65% e 99%"})
                </p>
                {getTrailMilestoneSpecs(trClass).map((spec) => {
                  const entry = trMilestones[spec.nex] ?? {
                    name: "",
                    description: "",
                  };
                  return (
                    <div
                      key={spec.nex}
                      className="rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
                          {spec.label}
                        </span>
                        <span className="font-mono text-[10px] uppercase text-[var(--text-muted)]">
                          {spec.required ? "Obrigatório" : "Opcional"}
                        </span>
                      </div>
                      <div>
                        <FieldLabel>
                          Nome da Habilidade ({spec.label}){spec.required ? " *" : ""}
                        </FieldLabel>
                        <Input
                          required={spec.required}
                          placeholder={`Nome do poder de ${spec.label}...`}
                          value={entry.name}
                          onChange={(e) =>
                            setTrMilestones((prev) => ({
                              ...prev,
                              [spec.nex]: {
                                ...(prev[spec.nex] ?? { name: "", description: "" }),
                                name: e.target.value,
                              },
                            }))
                          }
                          className="h-8 text-xs"
                        />
                      </div>
                      <div>
                        <FieldLabel>Descrição ({spec.label})</FieldLabel>
                        <Textarea
                          rows={2}
                          placeholder={`Efeito mecânico obtido em ${spec.label}...`}
                          value={entry.description}
                          onChange={(e) =>
                            setTrMilestones((prev) => ({
                              ...prev,
                              [spec.nex]: {
                                ...(prev[spec.nex] ?? { name: "", description: "" }),
                                description: e.target.value,
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <Button type="submit" variant="primary" className="w-full">
                {editingId ? (
                  <>
                    <Check className="h-4 w-4" /> Salvar Alterações
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" /> Salvar Trilha Homebrew
                  </>
                )}
              </Button>
            </form>
          </Card>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setMobilePreviewOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400 hover:text-zinc-200 lg:pointer-events-none"
              >
                <Eye className="h-3 w-3" /> Prévia ao vivo
                <span className="lg:hidden text-[10px] underline">
                  ({mobilePreviewOpen ? "ocultar" : "mostrar"})
                </span>
              </button>
              <div className={cn(!mobilePreviewOpen && "hidden lg:block")}>
                <Card className="p-4 space-y-2.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-display text-sm font-semibold text-zinc-100">
                      {trName.trim() || "Nome da Trilha"}
                    </p>
                    <Badge variant="outline" className="text-[10px] capitalize">
                      {trClass}
                    </Badge>
                  </div>
                  <p className="text-xs text-zinc-400">
                    {trDesc.trim() || "Descrição da trilha aparecerá aqui..."}
                  </p>
                  {(() => {
                    const previewAbs = buildTrailAbilitiesByNex(
                      trClass,
                      trMilestones
                    );
                    if (previewAbs.length === 0) return null;
                    return (
                      <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-2">
                        {previewAbs.map((ab) => (
                          <div key={ab.nex} className="text-xs">
                            <span className="font-mono text-[10px] font-bold uppercase text-amber-300 mr-1.5">
                              {trClass === "sobrevivente"
                                ? `EST ${ab.nex}`
                                : `NEX ${ab.nex}%`}
                            </span>
                            <span className="font-semibold text-[var(--text-primary)]">
                              {ab.name}
                            </span>
                            {ab.description && (
                              <p className="text-[11px] text-[var(--text-muted)] line-clamp-2 mt-0.5">
                                {ab.description}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </Card>
              </div>
            </div>

            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Trilhas Salvas ({homebrewTrails.length})
            </h2>
            {homebrewTrails.length === 0 ? (
              <Card className="p-8 text-center border-dashed text-xs text-zinc-500">
                Nenhuma trilha homebrew criada ainda.
              </Card>
            ) : (
              homebrewTrails.map((tr) => (
                <Card
                  key={tr.id}
                  className={cn(
                    "p-4 flex items-start justify-between gap-2",
                    editingId === tr.id && "ring-1 ring-[#ECECEF]"
                  )}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-zinc-100">{tr.name}</p>
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {tr.classId}
                      </Badge>
                      <Badge variant="outline" className="font-mono text-[10px]">
                        {tr.abilitiesByNex?.length ?? 0} marco(s)
                      </Badge>
                    </div>
                    {tr.description && (
                      <p className="text-xs text-zinc-400">{tr.description}</p>
                    )}
                    {(tr.abilitiesByNex?.length ?? 0) > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {tr.abilitiesByNex.map((ab) => (
                          <span
                            key={ab.nex}
                            className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--bg-base)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-body)]"
                          >
                            {tr.classId === "sobrevivente"
                              ? `Est. ${ab.nex}`
                              : `${ab.nex}%`}
                            : {ab.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        addHomebrewTrail({
                          ...tr,
                          id: generateId("hb-trail"),
                          name: `${tr.name} (Cópia)`,
                        });
                        notify(`Trilha "${tr.name}" duplicada`);
                      }}
                      title="Duplicar trilha"
                      aria-label={`Duplicar trilha ${tr.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-400 hover:bg-[#1B1B21] hover:text-zinc-100 transition-colors"
                    >
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditTrail(tr)}
                      title="Editar trilha"
                      aria-label={`Editar trilha ${tr.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-400 hover:bg-[#1B1B21] hover:text-zinc-100 transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingId === tr.id) resetTrailForm();
                        deleteHomebrewTrail(tr.id);
                      }}
                      title="Excluir trilha"
                      aria-label={`Excluir trilha ${tr.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-500 hover:bg-[#1B1B21] hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* ORIGENS HOMEBREW */}
      {tab === "origens" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-semibold text-zinc-100">
                {editingId ? "Editar Origem Homebrew" : "Criar Origem Homebrew"}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetOriginForm}
                  className="inline-flex items-center gap-1 rounded-[3px] border border-[#292932] bg-[#1B1B21] px-2 py-1 text-[11px] text-[#9A9AA6] hover:text-[#ECECEF]"
                >
                  <X className="h-3 w-3" /> Cancelar
                </button>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!oName.trim() || !oPowerName.trim()) return;
                const payload: OriginDefinition = {
                  id: editingId ?? generateId("hb-orig"),
                  name: oName.trim(),
                  source: "homebrew",
                  description: oDesc.trim(),
                  trainedSkills:
                    oSkill1 === oSkill2 ? [oSkill1] : [oSkill1, oSkill2],
                  powerName: oPowerName.trim(),
                  powerDescription: oPowerDesc.trim(),
                  isHomebrew: true,
                };
                if (editingId) {
                  updateHomebrewOrigin(payload);
                  resetOriginForm();
                  notify("Alterações salvas");
                } else {
                  addHomebrewOrigin(payload);
                  resetOriginForm();
                  notify("Origem Homebrew salva e disponível no Wizard de Criação!");
                }
              }}
              className="space-y-3"
            >
              <div>
                <FieldLabel>Nome da Origem *</FieldLabel>
                <Input
                  required
                  placeholder="Ex.: Investigador Particular"
                  value={oName}
                  onChange={(e) => setOName(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <FieldLabel>Perícia Treinada 1</FieldLabel>
                  <Select
                    value={oSkill1}
                    onChange={(e) => setOSkill1(e.target.value as SkillKey)}
                  >
                    {SKILLS_LIST.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <FieldLabel>Perícia Treinada 2</FieldLabel>
                  <Select
                    value={oSkill2}
                    onChange={(e) => setOSkill2(e.target.value as SkillKey)}
                  >
                    {SKILLS_LIST.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <div>
                <FieldLabel>Nome do Poder de Origem *</FieldLabel>
                <Input
                  required
                  placeholder="Ex.: Olho Clínico"
                  value={oPowerName}
                  onChange={(e) => setOPowerName(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel>Efeito do Poder de Origem</FieldLabel>
                <Textarea
                  rows={2}
                  placeholder="Benefício mecânico concedido pelo poder..."
                  value={oPowerDesc}
                  onChange={(e) => setOPowerDesc(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel>Descrição da Origem</FieldLabel>
                <Textarea
                  rows={2}
                  placeholder="Histórico e perfil do personagem..."
                  value={oDesc}
                  onChange={(e) => setODesc(e.target.value)}
                />
              </div>
              <Button type="submit" variant="primary" className="w-full">
                {editingId ? (
                  <>
                    <Check className="h-4 w-4" /> Salvar Alterações
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" /> Salvar Origem Homebrew
                  </>
                )}
              </Button>
            </form>
          </Card>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setMobilePreviewOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400 hover:text-zinc-200 lg:pointer-events-none"
              >
                <Eye className="h-3 w-3" /> Prévia ao vivo
                <span className="lg:hidden text-[10px] underline">
                  ({mobilePreviewOpen ? "ocultar" : "mostrar"})
                </span>
              </button>
              <div className={cn(!mobilePreviewOpen && "hidden lg:block")}>
                <Card className="p-4 space-y-1">
                  <p className="font-display text-sm font-semibold text-zinc-100">
                    {oName.trim() || "Nome da Origem"}
                  </p>
                  <p className="text-xs text-purple-300">
                    Poder: {oPowerName.trim() || "Poder de Origem"}
                  </p>
                  <p className="text-xs text-zinc-400">
                    {oPowerDesc.trim() || oDesc.trim() || "Descrição e poder da origem aparecerão aqui..."}
                  </p>
                </Card>
              </div>
            </div>

            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Origens Salvas ({homebrew.origins.length})
            </h2>
            {homebrew.origins.length === 0 ? (
              <Card className="p-8 text-center border-dashed text-xs text-zinc-500">
                Nenhuma origem homebrew criada ainda.
              </Card>
            ) : (
              homebrew.origins.map((o) => (
                <Card
                  key={o.id}
                  className={cn(
                    "p-4 flex items-start justify-between gap-2",
                    editingId === o.id && "ring-1 ring-[#ECECEF]"
                  )}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-zinc-100">{o.name}</p>
                    <p className="text-xs text-purple-300 mt-0.5">
                      Poder: {o.powerName}
                    </p>
                    <p className="text-xs text-zinc-400 mt-1">{o.powerDescription}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        addHomebrewOrigin({
                          ...o,
                          id: generateId("hb-orig"),
                          name: `${o.name} (Cópia)`,
                        });
                        notify(`Origem "${o.name}" duplicada`);
                      }}
                      title="Duplicar origem"
                      aria-label={`Duplicar origem ${o.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-400 hover:bg-[#1B1B21] hover:text-zinc-100 transition-colors"
                    >
                      <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditOrigin(o)}
                      title="Editar origem"
                      aria-label={`Editar origem ${o.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-400 hover:bg-[#1B1B21] hover:text-zinc-100 transition-colors"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingId === o.id) resetOriginForm();
                        deleteHomebrewOrigin(o.id);
                      }}
                      title="Excluir origem"
                      aria-label={`Excluir origem ${o.name}`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-[3px] text-zinc-500 hover:bg-[#1B1B21] hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* AMEAÇAS HOMEBREW — Construtor e Ficha Interativa Completa em 4 Abas */}
      {tab === "ameacas" && <HomebrewCreatureWorkspace />}
    </div>
  );
}
