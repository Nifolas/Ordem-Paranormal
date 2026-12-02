"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  FileText,
  Flame,
  Layers,
  Minus,
  Plus,
  Search,
  Skull,
  UserRound,
  Footprints,
  Shield,
  Sparkles,
  Upload,
  Zap,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { BASE_ORIGINS } from "@/data/origins";
import { ALL_CLASSES, getClassById } from "@/data/classes";
import {
  COMMUNITY_ORIGINS,
  COMMUNITY_POWERS,
  COMMUNITY_RITUALS,
  COMMUNITY_TRAILS,
} from "@/data/supplements";
import { SOURCE_LABELS, isCommunitySource } from "@/lib/sources";
import { SourceBadge, SourceToggleGroup, setCommunityList } from "@/components/SourceToggles";
import { BASE_TRAILS } from "@/data/trails";
import { BASE_CLASS_POWERS } from "@/data/classPowers";
import { BASE_GENERAL_POWERS } from "@/data/generalPowers";
import { BASE_PARANORMAL_POWERS } from "@/data/paranormalPowers";
import { BASE_RITUALS } from "@/data/rituals";
import { createDefaultSkills, SKILLS_BY_KEY, SKILLS_LIST } from "@/data/skills";
import {
  calculateVitals,
  getNexMilestones,
  getProgressionLevel,
  NEX_STEPS,
  SURVIVOR_STAGES,
} from "@/lib/ordem-rules";
import { cn, ELEMENT_STYLES, generateId } from "@/lib/utils";
import { BOOK_COVERS } from "@/lib/asset-map";
import { CLASS_VISUALS, RESOURCE_ICONS } from "@/lib/ui-icons";
import { TermTooltip } from "@/components/ui/TermTooltip";
import type {
  Agent,
  AgentAbility,
  AgentClassId,
  AttributeKey,
  ContentSource,
  Patente,
  SkillKey,
} from "@/types/ordem";
import {
  Badge,
  Button,
  Card,
  Input,
  Select,
  Textarea,
} from "@/components/ui/primitives";

const STEPS = [
  { id: 1, title: "Identidade", icon: UserRound },
  { id: 2, title: "Origem", icon: Compass },
  { id: 3, title: "Classe", icon: Shield },
  { id: 4, title: "Atributos", icon: Sparkles },
  { id: 5, title: "Revisão", icon: Check },
];

const ATTRIBUTES_META: { key: AttributeKey; label: string; desc: string }[] = [
  { key: "AGI", label: "Agilidade", desc: "Defesa, Esquiva, Pontaria, Furtividade, Reflexos" },
  { key: "FOR", label: "Força", desc: "Capacidade de Carga, Luta, Atletismo, dano corpo a corpo" },
  { key: "INT", label: "Intelecto", desc: "Investigação, Ocultismo, Perícias extras, Tecnologia" },
  { key: "PRE", label: "Presença", desc: "PE, PD, DT de Rituais, Vontade, Percepção" },
  { key: "VIG", label: "Vigor", desc: "Pontos de Vida (PV), Fortitude, Bloqueio" },
];

const PATENTES: Patente[] = [
  "Recruta",
  "Operador",
  "Agente Especial",
  "Oficial de Operações",
  "Agente de Elite",
];

export default function NovoAgenteWizardPage() {
  const router = useRouter();
  const { homebrew, addAgent } = useAppStore();

  const [step, setStep] = useState(1);

  // Step 1: Mode & Concept
  const [mode, setMode] = useState<"agente" | "sobrevivente">("agente");
  const [enabledSources, setEnabledSources] = useState<ContentSource[]>([
    "livro_basico",
    "sobrevivendo_ao_horror",
    "arquivos_secretos",
    "homebrew",
  ]);
  const [usePdRule, setUsePdRule] = useState(false);
  const [name, setName] = useState("");
  const [player, setPlayer] = useState("");
  const [patente, setPatente] = useState<Patente>("Recruta");
  const [avatar, setAvatar] = useState("");
  const [background, setBackground] = useState("");
  const [nex, setNex] = useState<number>(5);
  const [stage, setStage] = useState<number>(1);

  // Step 2: Attributes (Official rule: all 5 start at 1; distribute +4 Agente / +3 Sobrevivente)
  const [attributes, setAttributes] = useState<Record<AttributeKey, number>>({
    AGI: 1,
    FOR: 1,
    INT: 1,
    PRE: 1,
    VIG: 1,
  });

  // Step 3: Origin
  const filteredOrigins = useMemo(() => {
    const all = [...BASE_ORIGINS, ...COMMUNITY_ORIGINS, ...homebrew.origins];
    return all.filter((o) => enabledSources.includes(o.source ?? "livro_basico"));
  }, [homebrew.origins, enabledSources]);

  const [originId, setOriginId] = useState<string>(BASE_ORIGINS[0].id);
  const selectedOrigin = useMemo(
    () =>
      filteredOrigins.find((o) => o.id === originId) ??
      filteredOrigins[0] ??
      BASE_ORIGINS[0],
    [filteredOrigins, originId]
  );

  // Step 4: Class & Trail
  const [classId, setClassId] = useState<AgentClassId>("combatente");
  const [trilhaId, setTrilhaId] = useState<string | null>(null);

  const effectiveClassId: AgentClassId =
    mode === "sobrevivente" ? "sobrevivente" : classId === "sobrevivente" ? "combatente" : classId;

  const selectedClass = useMemo(
    () => getClassById(effectiveClassId),
    [effectiveClassId]
  );

  const availableTrails = useMemo(() => {
    const all = [...BASE_TRAILS, ...COMMUNITY_TRAILS, ...(homebrew.trails ?? [])];
    return all.filter(
      (t) =>
        t.classId === effectiveClassId &&
        enabledSources.includes(t.source ?? "livro_basico")
    );
  }, [effectiveClassId, homebrew.trails, enabledSources]);

  const trilhaUnlocked =
    effectiveClassId === "sobrevivente" ? stage >= 2 : nex >= 10;

  // Step 5: Skills, Powers & Initial Rituals
  const [chosenSkills, setChosenSkills] = useState<SkillKey[]>([]);
  const [combatentAtkSkill, setCombatentAtkSkill] = useState<"luta" | "pontaria">("luta");
  const [combatentDefSkill, setCombatentDefSkill] = useState<"fortitude" | "reflexos">("fortitude");
  const [predadorSecondSkill, setPredadorSecondSkill] = useState<
    "percepcao" | "sobrevivencia"
  >("percepcao");
  const [selectedPowerIds, setSelectedPowerIds] = useState<string[]>([]);
  const [selectedRitualIds, setSelectedRitualIds] = useState<string[]>([]);
  const [originSearch, setOriginSearch] = useState("");
  const [originBookTab, setOriginBookTab] = useState<
    | "todas"
    | "livro_basico"
    | "sobrevivendo_ao_horror"
    | "arquivos_secretos"
    | "suplementos"
    | "homebrew"
  >("livro_basico");
  const [expandedOriginIds, setExpandedOriginIds] = useState<
    Record<string, boolean>
  >({});
  const [expandedTrailIds, setExpandedTrailIds] = useState<Record<string, boolean>>({});
  const [trailBookTab, setTrailBookTab] = useState<
    | "todas"
    | "livro_basico"
    | "sobrevivendo_ao_horror"
    | "arquivos_secretos"
    | "suplementos"
    | "homebrew"
  >("todas");
  const [powerSearch, setPowerSearch] = useState("");
  const [ritualSearch, setRitualSearch] = useState("");

  const toggleSource = (src: ContentSource) => {
    setEnabledSources((prev) => {
      if (prev.includes(src)) {
        if (prev.length === 1) return prev;
        return prev.filter((s) => s !== src);
      }
      return [...prev, src];
    });
  };

  const handleModeChange = (nextMode: "agente" | "sobrevivente") => {
    setMode(nextMode);
    if (nextMode === "sobrevivente") {
      setClassId("sobrevivente");
      setNex(0);
      setStage(1);
      setTrilhaId(null);
      setAttributes({ AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 });
      if (!enabledSources.includes("sobrevivendo_ao_horror")) {
        setEnabledSources((prev) => [...prev, "sobrevivendo_ao_horror"]);
      }
    } else {
      if (classId === "sobrevivente") setClassId("combatente");
      setNex(5);
      setTrilhaId(null);
      setAttributes({ AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 });
    }
    setChosenSkills([]);
    setSelectedPowerIds([]);
    setSelectedRitualIds([]);
  };

  const attrValidation = useMemo(
    () => {
      const survivor = mode === "sobrevivente";
      const bonus = survivor ? (stage >= 3 ? 1 : 0) : nex >= 95 ? 4 : nex >= 80 ? 3 : nex >= 50 ? 2 : nex >= 20 ? 1 : 0;
      const basePoints = (survivor ? 3 : 4) + bonus;
      const maxAttribute = survivor ? 3 : nex >= 50 ? 5 : nex >= 20 ? 4 : 3;
      const zeroCount = Object.values(attributes).filter((value) => value === 0).length;
      const pointsRemaining = 5 + basePoints + zeroCount - Object.values(attributes).reduce((sum, value) => sum + (Number(value) || 0), 0);
      const errors: string[] = [];
      if (Object.values(attributes).some((value) => value > maxAttribute)) errors.push(`O limite atual é ${maxAttribute} por atributo.`);
      if (zeroCount > 1) errors.push("Você pode reduzir no máximo 1 atributo para 0.");
      if (pointsRemaining > 0) errors.push(`Faltam ${pointsRemaining} ponto(s) para distribuir.`);
      if (pointsRemaining < 0) errors.push(`Você excedeu ${Math.abs(pointsRemaining)} ponto(s). Reduza atributos para continuar.`);
      return { valid: errors.length === 0, pointsRemaining, zeroCount, errors, basePoints, maxAttribute, bonus };
    },
    [attributes, mode, nex, stage]
  );

  useEffect(() => {
    if (attrValidation.pointsRemaining < 0 || Object.values(attributes).some((value) => value > attrValidation.maxAttribute)) {
      setAttributes({ AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 });
    }
  }, [attrValidation.pointsRemaining, attrValidation.maxAttribute, attributes]);

  const milestones = useMemo(
    () =>
      getNexMilestones(
        effectiveClassId,
        effectiveClassId === "sobrevivente" ? 0 : nex,
        stage
      ),
    [effectiveClassId, nex, stage]
  );

  // Automatic locked skills from Origin + Class mandatory
  const lockedSkills = useMemo(() => {
    const set = new Set<SkillKey>(selectedOrigin.trainedSkills);
    if (effectiveClassId === "combatente") {
      set.add(combatentAtkSkill);
      set.add(combatentDefSkill);
    } else if (effectiveClassId === "ocultista") {
      set.add("ocultismo");
      set.add("vontade");
    } else if (effectiveClassId === "devoto") {
      set.add("religiao");
      set.add("diplomacia");
    } else if (effectiveClassId === "predador") {
      set.add(combatentAtkSkill);
      set.add(predadorSecondSkill);
    }
    return set;
  }, [
    selectedOrigin,
    effectiveClassId,
    combatentAtkSkill,
    combatentDefSkill,
    predadorSecondSkill,
  ]);

  const freeSkillQuota = useMemo(() => {
    const intVal = attributes.INT;
    if (effectiveClassId === "combatente") return Math.max(1, 1 + intVal);
    if (effectiveClassId === "especialista") return Math.max(1, 7 + intVal);
    if (effectiveClassId === "ocultista") return Math.max(1, 3 + intVal);
    if (effectiveClassId === "devoto") return Math.max(1, 4 + intVal);
    if (effectiveClassId === "predador") return Math.max(1, 3 + intVal);
    return Math.max(1, 1 + intVal); // sobrevivente
  }, [effectiveClassId, attributes.INT]);

  const availablePowers = useMemo(() => {
    const all = [
      ...BASE_CLASS_POWERS.filter((p) => p.classId === effectiveClassId),
      ...BASE_GENERAL_POWERS,
      ...BASE_PARANORMAL_POWERS,
      ...COMMUNITY_POWERS.filter(
        (p) => p.category !== "classe" || p.classId === effectiveClassId
      ),
      ...(homebrew.powers ?? []).filter(
        (p) => !p.classId || p.classId === effectiveClassId
      ),
    ];
    return all.filter((p) => enabledSources.includes(p.source ?? "livro_basico"));
  }, [effectiveClassId, homebrew.powers, enabledSources]);

  const availableRituals = useMemo(() => {
    const maxCircle = milestones.maxRitualCircle;
    return [...homebrew.rituals, ...COMMUNITY_RITUALS, ...BASE_RITUALS].filter(
      (r) =>
        r.circle <= Math.max(1, maxCircle) &&
        enabledSources.includes(r.source ?? "livro_basico")
    );
  }, [homebrew.rituals, milestones.maxRitualCircle, enabledSources]);

  const initialRitualQuota = useMemo(() => {
    if (effectiveClassId === "devoto") {
      // Disruptura: 2 rituais de 1º círculo + 1 por novo círculo desbloqueado
      return 2 + Math.max(0, milestones.maxRitualCircle - 1);
    }
    if (effectiveClassId !== "ocultista") return 0;
    const lvl = getProgressionLevel("ocultista", nex);
    // 3 at NEX 5% (lvl 1) + 1 per NEX step increase
    return 3 + (lvl - 1);
  }, [effectiveClassId, nex, milestones.maxRitualCircle]);

  const transcenderSelectedCount = useMemo(() => {
    return selectedPowerIds.filter((id) => {
      const p = availablePowers.find((x) => x.id === id);
      return p?.name.toLowerCase().startsWith("transcender");
    }).length;
  }, [selectedPowerIds, availablePowers]);

  const previewVitals = useMemo(
    () =>
      calculateVitals({
        classId: effectiveClassId,
        nex: effectiveClassId === "sobrevivente" ? 0 : nex,
        stage,
        vig: attributes.VIG,
        pre: attributes.PRE,
        patente,
        optionalRules: usePdRule ? ["jogando_sem_sanidade"] : [],
        halfInitialSan: Boolean(
          selectedOrigin.efeitosPassivos?.metadeSanInicial ||
            selectedOrigin.halfInitialSan
        ),
        transcenderCount: transcenderSelectedCount,
      }),
    [
      effectiveClassId,
      nex,
      stage,
      attributes.VIG,
      attributes.PRE,
      patente,
      usePdRule,
      selectedOrigin.id,
      transcenderSelectedCount,
    ]
  );

  const adjustAttribute = (key: AttributeKey, delta: number) => {
    setAttributes((prev) => {
      const next = prev[key] + delta;
      if (next < 0 || next > attrValidation.maxAttribute) return prev;
      return { ...prev, [key]: next };
    });
  };

  const toggleFreeSkill = (key: SkillKey) => {
    if (lockedSkills.has(key)) return;
    setChosenSkills((prev) => {
      if (prev.includes(key)) return prev.filter((k) => k !== key);
      if (prev.length >= freeSkillQuota) return prev;
      return [...prev, key];
    });
  };

  const togglePower = (id: string) => {
    setSelectedPowerIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= Math.max(milestones.classPowersCount, 0)) return prev;
      return [...prev, id];
    });
  };

  const toggleRitual = (id: string) => {
    setSelectedRitualIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= initialRitualQuota) return prev;
      return [...prev, id];
    });
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setAvatar(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleFinish = () => {
    const now = new Date().toISOString();
    const allTrained = Array.from(
      new Set<SkillKey>([...lockedSkills, ...chosenSkills])
    );
    const skills = createDefaultSkills(allTrained);

    const abilities: AgentAbility[] = [
      {
        id: generateId("ab"),
        name: selectedOrigin.powerName,
        source: "Origem",
        peCost: selectedOrigin.powerPeCost ?? 0,
        description: selectedOrigin.powerDescription,
        bookSource: selectedOrigin.source,
      },
      {
        id: generateId("ab"),
        name: selectedClass.baseAbility.name,
        source: "Classe",
        peCost: selectedClass.baseAbility.peCost,
        description: selectedClass.baseAbility.description,
        bookSource: selectedClass.source,
      },
    ];

    // Trail abilities unlocked at current NEX/Stage
    const chosenTrail = availableTrails.find((t) => t.id === trilhaId);
    if (chosenTrail && trilhaUnlocked) {
      chosenTrail.abilitiesByNex.forEach((ta) => {
        const thresholdOk =
          effectiveClassId === "sobrevivente"
            ? stage >= ta.nex
            : nex >= ta.nex;
        if (thresholdOk) {
          abilities.push({
            id: generateId("ab"),
            name: ta.name,
            source: "Trilha",
            peCost: ta.peCost ?? 0,
            description: ta.description,
            bookSource: chosenTrail.source,
          });
        }
      });
    }

    // Selected powers from Step 5
    selectedPowerIds.forEach((pid) => {
      const def = availablePowers.find((p) => p.id === pid);
      if (!def) return;
      abilities.push({
        id: generateId("ab"),
        name: def.name,
        source:
          def.category === "paranormal"
            ? "Paranormal"
            : def.category === "geral"
            ? "Geral"
            : "Classe",
        peCost: def.peCost,
        element: def.element,
        description: def.description,
        affinityDescription: def.affinityDescription,
        isTranscender: def.name.toLowerCase().startsWith("transcender"),
        bookSource: def.source,
      });
    });

    // Apply RD passives from Origin (PV/PE/SAN/Defense passives are computed dynamically by ordem-rules!)
    const eff = selectedOrigin.efeitosPassivos;
    const initialResistances: Record<string, number> = {};
    if (eff?.rdMentalPorInt && attributes.INT > 0) {
      initialResistances.Mental = attributes.INT * eff.rdMentalPorInt;
    }
    if (eff?.rdMentalPorPre && attributes.PRE > 0) {
      initialResistances.Mental =
        (initialResistances.Mental ?? 0) + attributes.PRE * eff.rdMentalPorPre;
    }
    if (eff?.rdGeral && eff.rdGeral > 0) {
      initialResistances.Geral = eff.rdGeral;
    }

    const chosenRituals = availableRituals.filter((r) =>
      selectedRitualIds.includes(r.id)
    );

    const newAgent: Agent = {
      id: generateId("agent"),
      name: name.trim() || "Agente Sem Nome",
      player: player.trim() || "Jogador",
      avatar: avatar.trim(),
      originId: selectedOrigin.id,
      classId: effectiveClassId,
      trilhaId: trilhaUnlocked ? trilhaId : null,
      nex: effectiveClassId === "sobrevivente" ? 0 : nex,
      stage: effectiveClassId === "sobrevivente" ? stage : undefined,
      patente,
      transcenderCount: transcenderSelectedCount,
      permanentSanLoss: 0,
      enabledSources,
      optionalRules: usePdRule ? ["jogando_sem_sanidade"] : [],
      attributes,
      status: {
        pv: {
          current: previewVitals.maxPv,
          temp: 0,
          maxOverride: null,
          autoCalc: true,
        },
        san: {
          current: previewVitals.maxSan,
          temp: 0,
          maxOverride: null,
          autoCalc: true,
        },
        pe: {
          current: previewVitals.maxPe,
          temp: 0,
          maxOverride: null,
          autoCalc: true,
        },
        pd: {
          current: previewVitals.maxPd,
          temp: 0,
          maxOverride: null,
          autoCalc: true,
        },
        machucado: false,
        morrendo: false,
        morrendoTurns: 0,
        perturbado: false,
        enlouquecendo: false,
        enlouquecendoTurns: 0,
        vulneravel: false,
      },
      defense: {
        protectionBonus: 0,
        shieldBonus: 0,
        paranormalAccessoryBonus: 0,
        abilityBonus: 0,
        otherBonus: 0,
        displacement: 9,
        resistances: initialResistances,
      },
      ritualDTBonus: 0,
      skills,
      attacks: [
        {
          id: generateId("atk"),
          name: "Ataque Desarmado",
          skill: "luta",
          attackBonus: 0,
          damageFormula: `1d3+${attributes.FOR + (eff?.danoCorpoACorpo ?? 0)}`,
          damageType: "Impacto",
          threatRange: 20,
          critMultiplier: 2,
          range: "Corpo a Corpo",
        },
      ],
      abilities,
      rituals: chosenRituals,
      inventory: [],
      description: {
        appearance: "",
        personality: "",
        background: background.trim(),
        objective: "",
        favorites: "",
        notes: "",
      },
      createdAt: now,
      updatedAt: now,
    };

    addAgent(newAgent);
    router.push(`/agente/${newAgent.id}`);
  };

  const canAdvance =
    step === 1
      ? name.trim().length > 0
      : step === 4
      ? attrValidation.valid
      : true;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#22222A] pb-5">
        <div>
          <Link
            href="/agentes"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#8E8E9E] hover:text-[#F4F4F5] mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Voltar para Meus Agentes
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F5]">
            Recrutamento de Investigador
          </h1>
          <p className="text-xs text-[#8E8E9E] mt-0.5">
            Ordem Paranormal RPG v1.2 · Suporte a Sobrevivendo ao Horror e Homebrew
          </p>
        </div>

        {/* Live Vitals Preview Strip */}
        <div className="flex items-center gap-3 rounded-md border border-[#22222A] bg-[#101014] px-4 py-2.5 font-mono text-xs tabular-nums">
          <div>
            <span className="text-[10px] text-red-400 flex items-center gap-1">
              <RESOURCE_ICONS.pv.icon className="h-3 w-3" />
              <TermTooltip term="PV" />
            </span>
            <span className="font-bold text-[#F4F4F5]">{previewVitals.maxPv}</span>
          </div>
          {usePdRule ? (
            <div>
              <span className="text-[10px] text-purple-400 flex items-center gap-1">
                <RESOURCE_ICONS.pd.icon className="h-3 w-3" />
                <TermTooltip term="PD" />
              </span>
              <span className="font-bold text-[#F4F4F5]">{previewVitals.maxPd}</span>
            </div>
          ) : (
            <>
              <div>
                <span className="text-[10px] text-sky-400 flex items-center gap-1">
                  <RESOURCE_ICONS.san.icon className="h-3 w-3" />
                  <TermTooltip term="SAN" />
                </span>
                <span className="font-bold text-[#F4F4F5]">{previewVitals.maxSan}</span>
              </div>
              <div>
                <span className="text-[10px] text-amber-400 flex items-center gap-1">
                  <RESOURCE_ICONS.pe.icon className="h-3 w-3" />
                  <TermTooltip term="PE" />
                </span>
                <span className="font-bold text-[#F4F4F5]">{previewVitals.maxPe}</span>
              </div>
            </>
          )}
          <div className="border-l border-[#22222A] pl-3">
            <span className="text-[10px] text-[#8E8E9E] block">LIM. PE</span>
            <span className="font-bold text-[#F4F4F5]">{previewVitals.peLimit}</span>
          </div>
        </div>
      </div>

      {/* 5-Step Progress Indicator */}
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-700/60" aria-label={`Etapa ${step} de 5`}>
        <div className="h-full rounded-full bg-indigo-400 transition-all" style={{ width: `${step * 20}%` }} />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {STEPS.map((s) => {
          const active = step === s.id;
          const done = step > s.id;
          const StepIcon = s.icon;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                if (s.id < step) setStep(s.id);
              }}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all",
                active
                  ? "border-indigo-300/60 bg-indigo-400/10 text-[#F4F4F5] shadow-sm"
                  : done
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-200"
                  : "border-[#22222A] bg-[#101014] text-zinc-300"
              )}
            >
              <span
                className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border",
                  active
                  ? "border-indigo-300/50 bg-indigo-400/15 text-indigo-200"
                    : done
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                  : "border-[#22222A] bg-[#0D0D11] text-zinc-300"
                )}
              >
              {done ? <Check className="h-4 w-4" /> : <StepIcon className="h-4 w-4" />}
              </span>
              <span className="text-xs font-semibold leading-tight">{s.title}</span>
            </button>
          );
        })}
      </div>

      {/* ================= STEP 1: MODO & CONCEITO ================= */}
      {step === 1 && (
        <Card className="p-5 sm:p-6 space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleModeChange("agente")}
              className={cn(
                "rounded-[3px] border p-4 text-left transition-colors",
                mode === "agente"
                  ? "border-[#ECECEF] bg-[#1B1B21]"
                  : "border-[#292932] bg-[#141418] hover:border-[#3E3E4B] hover:bg-[#191920]"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-[#ECECEF] whitespace-nowrap">
                  Agente da Ordem
                </h2>
                <span className="rounded-[2px] border border-emerald-700/60 bg-emerald-950/60 px-2 py-0.5 font-mono text-[10px] leading-none font-medium uppercase tracking-wider text-emerald-300 whitespace-nowrap shrink-0">
                  Recomendado
                </span>
              </div>
              <p className="font-mono text-xs text-[#9A9AA6] mt-0.5">
                NEX 5%–99% · Livro Básico
              </p>
              <p className="mt-2.5 text-xs text-[#9A9AA6] leading-relaxed">
                +4 pontos de atributo, escolha entre Combatente, Especialista ou Ocultista, Trilhas em NEX 10% e Limite de PE escalável.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleModeChange("sobrevivente")}
              className={cn(
                "rounded-[3px] border p-4 text-left transition-colors",
                mode === "sobrevivente"
                  ? "border-[#ECECEF] bg-[#1B1B21]"
                  : "border-[#292932] bg-[#141418] hover:border-[#3E3E4B] hover:bg-[#191920]"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-[#ECECEF] whitespace-nowrap">
                  Sobrevivente
                </h2>
                <span className="rounded-[2px] border border-red-800/60 bg-[#991B1B]/25 px-2 py-0.5 font-mono text-[10px] leading-none font-medium uppercase tracking-wider text-red-300 whitespace-nowrap shrink-0">
                  SaH
                </span>
              </div>
              <p className="font-mono text-xs text-[#9A9AA6] mt-0.5">
                NEX 0% · Estágios 1–5
              </p>
              <p className="mt-2.5 text-xs text-[#9A9AA6] leading-relaxed">
                +3 pontos de atributo, Limite de PE fixo em 1, Trilhas Durão / Esperto / Esotérico nos Estágios 2 e 4.
              </p>
            </button>
          </div>

          <details className="rounded-[3px] border border-[#292932] bg-[#141418] p-4">
            <summary className="cursor-pointer list-none text-xs font-semibold text-[#ECECEF] marker:hidden">
              <span className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#9A9AA6]" strokeWidth={1.5} />
                  <span>Personalizar livros e regras opcionais</span>
                </span>
                <span className="rounded-[2px] border border-[#292932] bg-[#1B1B21] px-2 py-0.5 font-mono text-[10px] leading-none uppercase tracking-wider text-[#9A9AA6]">
                  {enabledSources.length} fontes ativas
                </span>
              </span>
              <span className="mt-1 block pl-6 text-xs font-normal text-[#6E6E7A]">
                Os livros oficiais já estão selecionados. Abra para ajustar suplementos e regras avançadas.
              </span>
            </summary>
            <div className="mt-4 space-y-4 border-t border-[#292932] pt-4">
              <SourceToggleGroup
                enabled={enabledSources}
                onToggle={toggleSource}
                onSetCommunity={(on) => setEnabledSources((prev) => setCommunityList(prev, on))}
              />
              <label className="inline-flex items-center gap-2 text-xs text-[#9A9AA6] cursor-pointer">
                <input type="checkbox" checked={usePdRule} onChange={(e) => setUsePdRule(e.target.checked)} className="rounded-[2px] border-[#292932] bg-[#1B1B21]" />
                Usar Pontos de Determinação (PD), que substitui PE e SAN por uma barra unificada (SaH)
              </label>
            </div>
          </details>

          {/* Identity Fields */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-zinc-300 block mb-1">
                Nome do Agente *
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Arthur Cervero, Liz Webber..."
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-300 block mb-1">
                Nome do Jogador
              </label>
              <Input
                value={player}
                onChange={(e) => setPlayer(e.target.value)}
                placeholder="Seu nome"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-300 block mb-1">
                {mode === "sobrevivente" ? (
                  "Estágio Inicial (1 a 5)"
                ) : (
                  <>
                    <TermTooltip term="NEX" label="NEX" /> Inicial
                  </>
                )}
              </label>
              {mode === "sobrevivente" ? (
                <Select
                  value={stage}
                  onChange={(e) => {
                    const st = Number(e.target.value);
                    setStage(st);
                    if (st < 2) setTrilhaId(null);
                  }}
                  className="font-mono"
                >
                  {SURVIVOR_STAGES.map((st) => (
                    <option key={st} value={st}>
                      Estágio {st} (NEX 0%)
                    </option>
                  ))}
                </Select>
              ) : (
                <Select
                  value={nex}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setNex(val);
                    if (val < 10) setTrilhaId(null);
                  }}
                  className="font-mono"
                >
                  {NEX_STEPS.map((n) => (
                    <option key={n} value={n}>
                      NEX {n}%
                    </option>
                  ))}
                </Select>
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-300 block mb-1">
                <TermTooltip term="Patente" label="Patente" /> na Ordem
              </label>
              <Select
                value={patente}
                onChange={(e) => setPatente(e.target.value as Patente)}
              >
                {PATENTES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_auto] items-end">
            <div>
              <label className="text-xs font-medium text-zinc-300 block mb-1">
                Avatar (URL de imagem ou upload local)
              </label>
              <Input
                value={avatar.startsWith("data:") ? "(Imagem carregada via arquivo)" : avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="https://..."
              />
            </div>
            <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[#2C2C3E] bg-[#181824] px-3 text-xs font-medium text-zinc-200 hover:bg-[#222234]">
              <Upload className="h-3.5 w-3.5" /> Enviar Imagem
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-300 block mb-1">
              Histórico Resumido (opcional)
            </label>
            <Textarea
              rows={2}
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              placeholder="Como o paranormal cruzou o seu caminho?"
            />
          </div>
        </Card>
      )}

      {/* ================= STEP 4: ATRIBUTOS ================= */}
      {step === 4 && (
        <Card className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-[#F4F4F5]">
                Distribuição de Atributos (+{attrValidation.basePoints} pontos)
              </h2>
              <p className="text-xs text-[#8E8E9E] mt-0.5">
                Todos começam em <strong className="text-[#F4F4F5]">1</strong>. {mode === "sobrevivente" ? `${stage >= 3 ? "3 iniciais + 1 pelo Estágio 3" : "3 pontos iniciais"}` : `${mode === "agente" ? `${nex < 20 ? "4 iniciais" : `${4} iniciais + ${attrValidation.bonus} por NEX ${nex}%`}` : ""}`}. Máximo {attrValidation.maxAttribute} por atributo; reduzir um para 0 concede +1 ponto.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() =>
                  setAttributes({ AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 })
                }
              >
                Resetar (todos em 1)
              </Button>
              <Badge
                variant={attrValidation.pointsRemaining === 0 && attrValidation.valid ? "success" : "warning"}
                className="font-mono text-xs px-3 py-1 tabular-nums"
              >
                Restantes: {attrValidation.pointsRemaining} pt(s)
                {attrValidation.zeroCount > 0 ? " (+1 de atributo 0)" : ""}
              </Badge>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-5">
            {ATTRIBUTES_META.map((meta) => {
              const val = attributes[meta.key];
              const canDecrease =
                val > 0 && !(val === 1 && attrValidation.zeroCount >= 1);
              const canIncrease = val < attrValidation.maxAttribute && attrValidation.pointsRemaining > 0;
              return (
                <div
                  key={meta.key}
                  className="rounded-md border border-[#22222A] bg-[#0D0D11] p-4 flex flex-col items-center text-center justify-between gap-3"
                >
                  <div>
                    <span className="font-mono text-xs font-bold tracking-[0.18em] text-[#F4F4F5]">
                      {meta.key}
                    </span>
                    <p className="text-xs font-semibold text-[#D4D4D8] mt-0.5">{meta.label}</p>
                    <p className="mt-1 text-[10px] text-[#6E6E7E] leading-snug">
                      {meta.desc}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => adjustAttribute(meta.key, -1)}
                      disabled={!canDecrease}
                      title={
                        val === 1 && attrValidation.zeroCount >= 1
                          ? "Limite de 1 atributo em 0 já atingido"
                          : "Reduzir atributo"
                      }
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </Button>
                    <span className="w-8 font-mono text-2xl font-bold text-[#F4F4F5] tabular-nums">
                      {val}
                    </span>
                    <Button
                      size="icon"
                      variant="outline"
                      onClick={() => adjustAttribute(meta.key, 1)}
                      disabled={!canIncrease}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {!attrValidation.valid && (
            <div className="rounded-sm border border-amber-500/40 bg-amber-600/10 p-3 text-xs text-amber-200 space-y-1">
              {attrValidation.errors.map((err, i) => (
                <p key={i}>• {err}</p>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* ================= STEP 2: ORIGEM ================= */}
      {step === 2 && (() => {
        const getBookGroup = (
          src?: ContentSource
        ):
          | "livro_basico"
          | "sobrevivendo_ao_horror"
          | "arquivos_secretos"
          | "suplementos"
          | "homebrew" => {
          const s = src ?? "livro_basico";
          if (s === "livro_basico") return "livro_basico";
          if (s === "sobrevivendo_ao_horror") return "sobrevivendo_ao_horror";
          if (s === "arquivos_secretos") return "arquivos_secretos";
          if (s === "homebrew") return "homebrew";
          return "suplementos";
        };

        const q = originSearch.trim().toLowerCase();
        const searchMatchedOrigins = filteredOrigins.filter((origin) => {
          if (!q) return true;
          return (
            origin.name.toLowerCase().includes(q) ||
            origin.powerName.toLowerCase().includes(q) ||
            origin.powerDescription.toLowerCase().includes(q) ||
            origin.description.toLowerCase().includes(q) ||
            origin.trainedSkills.some((sk) =>
              (SKILLS_BY_KEY[sk]?.name ?? sk).toLowerCase().includes(q)
            )
          );
        });

        const originGroupMeta: {
          id:
            | "livro_basico"
            | "sobrevivendo_ao_horror"
            | "arquivos_secretos"
            | "suplementos"
            | "homebrew";
          label: string;
          subtitle: string;
          recommended?: boolean;
          icon: React.ComponentType<{ className?: string }>;
          iconCls: string;
          cover?: string;
        }[] = [
          {
            id: "livro_basico",
            label: "Livro Básico",
            subtitle: "Origens clássicas do sistema oficial — ideais para seu primeiro agente.",
            recommended: true,
            icon: BookOpen,
            iconCls: "text-emerald-400",
            cover: BOOK_COVERS.livro_basico,
          },
          {
            id: "sobrevivendo_ao_horror",
            label: "Sobrevivendo ao Horror",
            subtitle: "Suplemento oficial focado em investigação e terror de sobrevivência.",
            icon: Skull,
            iconCls: "text-rose-400",
            cover: BOOK_COVERS.sobrevivendo_ao_horror,
          },
          {
            id: "arquivos_secretos",
            label: "Arquivos Secretos",
            subtitle: "Origens temáticas das edições oficiais de Arquivos Secretos.",
            icon: FileText,
            iconCls: "text-amber-400",
            cover: BOOK_COVERS.arquivos_secretos,
          },
          {
            id: "suplementos",
            label: "Suplementos",
            subtitle: "Grimório do Cataclisma e expansões da comunidade habilitadas na ficha.",
            icon: Compass,
            iconCls: "text-purple-400",
            cover: BOOK_COVERS.suplementos,
          },
          {
            id: "homebrew",
            label: "Homebrew",
            subtitle: "Origens personalizadas criadas por você.",
            icon: Sparkles,
            iconCls: "text-pink-400",
          },
        ];

        const countsByGroup = {
          todas: searchMatchedOrigins.length,
          livro_basico: searchMatchedOrigins.filter(
            (o) => getBookGroup(o.source) === "livro_basico"
          ).length,
          sobrevivendo_ao_horror: searchMatchedOrigins.filter(
            (o) => getBookGroup(o.source) === "sobrevivendo_ao_horror"
          ).length,
          arquivos_secretos: searchMatchedOrigins.filter(
            (o) => getBookGroup(o.source) === "arquivos_secretos"
          ).length,
          suplementos: searchMatchedOrigins.filter(
            (o) => getBookGroup(o.source) === "suplementos"
          ).length,
          homebrew: searchMatchedOrigins.filter(
            (o) => getBookGroup(o.source) === "homebrew"
          ).length,
        };

        const visibleGroups = originGroupMeta
          .filter((g) =>
            originBookTab === "todas"
              ? countsByGroup[g.id] > 0
              : g.id === originBookTab
          )
          .map((g) => ({
            ...g,
            items: searchMatchedOrigins.filter(
              (o) => getBookGroup(o.source) === g.id
            ),
          }));

        const renderOriginCard = (origin: (typeof filteredOrigins)[number]) => {
          const selected = selectedOrigin.id === origin.id;
          const isExpanded = Boolean(expandedOriginIds[origin.id]);
          const isLongPower = origin.powerDescription.length > 155;

          return (
            <div
              key={origin.id}
              onClick={() => setOriginId(origin.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setOriginId(origin.id);
                }
              }}
              className={cn(
                "w-full cursor-pointer rounded-[3px] border border-l-2 px-4 py-3 text-left transition-colors space-y-2",
                selected
                  ? "border-[#ECECEF] border-l-[#ECECEF] bg-[#1B1B21]"
                  : "border-[#292932] border-l-[#3E3E4B] bg-[#141418] hover:border-[#3E3E4B] hover:bg-[#191920]"
              )}
            >
              {/* Header Row: Name + Discrete Book Stamp + 2 Trained Skills */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap min-w-0">
                  <span
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border font-mono text-[10px]",
                      selected
                        ? "border-[#ECECEF] bg-[#ECECEF] text-[#0D0D10]"
                        : "border-[#3E3E4B] bg-[#141418] text-transparent"
                    )}
                  >
                    <Check className="h-3 w-3" strokeWidth={2} />
                  </span>
                  <h3 className="font-display text-sm font-semibold text-[#ECECEF]">
                    {origin.name}
                  </h3>
                  <SourceBadge source={origin.source} />
                  <button
                    type="button"
                    aria-label={`${isExpanded ? "Recolher" : "Expandir"} ${origin.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedOriginIds((prev) => ({
                        ...prev,
                        [origin.id]: !isExpanded,
                      }));
                    }}
                    className="rounded-[2px] p-1 text-[#9A9AA6] hover:bg-[#22222A] hover:text-[#ECECEF] transition-colors"
                  >
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform",
                        isExpanded && "rotate-180"
                      )}
                      strokeWidth={1.5}
                    />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {origin.trainedSkills.map((sk) => (
                    <span
                      key={sk}
                      className="inline-flex items-center rounded-[2px] border border-[#292932] bg-[#141418] px-2 py-0.5 font-mono text-[10px] leading-none font-medium uppercase tracking-wider text-[#ECECEF]"
                    >
                      {SKILLS_BY_KEY[sk]?.name ?? sk}
                    </span>
                  ))}
                  {origin.trainedSkillNotes?.map((note, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center rounded-[2px] border border-[#292932] bg-transparent px-2 py-0.5 font-mono text-[10px] leading-none font-medium uppercase tracking-wider text-[#9A9AA6]"
                    >
                      {note}
                    </span>
                  ))}
                </div>
              </div>

              {isExpanded && origin.prerequisites && (
                <p className="font-mono text-[11px] text-amber-300">
                  Pré-requisito: {origin.prerequisites}
                </p>
              )}

              {/* Power Name + Short Summary with Expandable Full Text */}
              {isExpanded && <div className="rounded-md border border-[#1E1E26] bg-[#0A0A0E] px-3.5 py-2.5 space-y-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-purple-300">
                      PODER · {origin.powerName}
                    </span>
                    {(origin.powerPeCost ?? 0) > 0 && (
                      <span className="font-mono text-[10px] text-amber-300">
                        ({origin.powerPeCost} PE)
                      </span>
                    )}
                  </div>

                  {isLongPower && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedOriginIds((prev) => ({
                          ...prev,
                          [origin.id]: !isExpanded,
                        }));
                      }}
                      className="inline-flex items-center gap-1 font-mono text-[10px] text-zinc-400 hover:text-zinc-100"
                    >
                      {isExpanded ? (
                        <>
                          Recolher <ChevronUp className="h-3 w-3" />
                        </>
                      ) : (
                        <>
                          Ler texto completo <ChevronDown className="h-3 w-3" />
                        </>
                      )}
                    </button>
                  )}
                </div>

                <p
                  className={cn(
                    "text-[13px] text-[#D4D4D8] leading-relaxed",
                    !isExpanded && isLongPower && "line-clamp-2"
                  )}
                >
                  {origin.powerDescription}
                </p>
              </div>}
            </div>
          );
        };

        return (
          <Card className="p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#22222A] pb-3.5">
              <div>
                <h2 className="font-display text-base font-bold text-[#F4F4F5]">
                  Escolha sua Origem ({filteredOrigins.length} disponíveis)
                </h2>
                <p className="text-xs text-[#8E8E9E] mt-0.5">
                  Navegue por livro/suplemento. Se for sua primeira ficha, recomendamos começar pelo <strong className="text-emerald-300">Livro Básico</strong>.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E7E]" />
                <Input
                  value={originSearch}
                  onChange={(e) => {
                    setOriginSearch(e.target.value);
                    if (e.target.value.trim() && originBookTab !== "todas") {
                      setOriginBookTab("todas");
                    }
                  }}
                  placeholder="Buscar origem, perícia ou poder..."
                  className="h-8 pl-8 text-xs"
                />
              </div>
            </div>

            {/* Book / Category Tabs with Real Covers, Counters & "Recomendado" Stamp */}
            <div className="flex flex-wrap items-stretch gap-2.5">
              {originGroupMeta.map((g) => {
                const count = countsByGroup[g.id];
                if (count === 0 && g.id === "homebrew") return null;
                const active = originBookTab === g.id;
                const Icon = g.icon;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setOriginBookTab(g.id)}
                    className={cn(
                      "group flex w-[124px] sm:w-[132px] flex-col items-center gap-2 rounded-[3px] border p-2 text-left transition-colors",
                      active
                        ? "border-[#ECECEF] bg-[#1B1B21] text-[#ECECEF]"
                        : "border-[#292932] bg-[#141418] text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF]"
                    )}
                  >
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2px] border border-[#292932] bg-[#0D0D10]">
                      {g.cover ? (
                        <>
                          <img
                            src={g.cover}
                            alt={g.label}
                            loading="lazy"
                            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                        </>
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#1B1B21]">
                          <Icon className={cn("h-6 w-6", g.iconCls)} />
                        </div>
                      )}
                      {g.recommended && (
                        <span className="absolute left-1.5 top-1.5 rounded-[2px] border border-emerald-500/40 bg-[#0D0D10]/85 px-1.5 py-0.5 font-mono text-[9px] leading-none font-semibold uppercase tracking-wider text-emerald-300">
                          Recomendado
                        </span>
                      )}
                    </div>
                    <div className="flex w-full flex-col items-center gap-0.5 text-center">
                      <span className="text-[11px] font-semibold leading-tight">
                        {g.label}
                      </span>
                      <span className="font-mono text-[10px] leading-none text-[#6E6E7A]">
                        {count} origens
                      </span>
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setOriginBookTab("todas")}
                className={cn(
                  "inline-flex h-fit self-start items-center gap-1.5 rounded-[3px] border px-3 py-2 text-xs font-medium transition-colors",
                  originBookTab === "todas"
                    ? "border-[#ECECEF] bg-[#1B1B21] text-[#ECECEF]"
                    : "border-[#292932] bg-[#141418] text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF]"
                )}
              >
                <Layers className="h-3.5 w-3.5 text-[#9A9AA6]" strokeWidth={1.5} />
                <span>Todas</span>
                <span className="font-mono text-[10px] text-[#6E6E7A]">
                  ({countsByGroup.todas})
                </span>
              </button>
            </div>

            {/* Origins Grouped by Section Headers */}
            {visibleGroups.every((g) => g.items.length === 0) ? (
              <div className="rounded-lg border border-dashed border-[#22222A] bg-[#0B0B0F] p-8 text-center text-xs text-zinc-400 space-y-2">
                <p>Nenhuma origem encontrada neste livro com o filtro atual.</p>
                {originBookTab !== "todas" && (
                  <Button
                    size="xs"
                    variant="outline"
                    onClick={() => setOriginBookTab("todas")}
                  >
                    Ver em Todos os Livros ({countsByGroup.todas})
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                {visibleGroups.map((group) => {
                  if (group.items.length === 0) return null;
                  const GroupIcon = group.icon;
                  return (
                    <div key={group.id} className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                        <div className="flex items-center gap-2">
                          <GroupIcon
                            className={cn("h-4 w-4", group.iconCls)}
                          />
                          <h3 className="font-display text-sm font-bold text-zinc-100">
                            {group.label}
                          </h3>
                          {group.recommended && (
                            <Badge variant="success" className="text-[9px] font-mono">
                              RECOMENDADO PARA INICIANTES
                            </Badge>
                          )}
                          <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-zinc-300 tabular-nums">
                            {group.items.length}
                          </span>
                        </div>
                        <span className="text-[11px] text-zinc-400">
                          {group.subtitle}
                        </span>
                      </div>

                      <div className="flex flex-col gap-2.5">
                        {group.items.map(renderOriginCard)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        );
      })()}

      {/* ================= STEP 3: CLASSE & TRILHA ================= */}
      {step === 3 && (
        <Card className="p-6 space-y-6">
          <div className="border-b border-[#22222A] pb-3">
            <h2 className="font-display text-base font-bold text-[#F4F4F5]">
              Classe{" "}
              {trilhaUnlocked
                ? "& Trilha"
                : "(Trilha desbloqueia em NEX 10% / Estágio 2)"}
            </h2>
            <p className="text-xs text-[#8E8E9E] mt-0.5">
              Define PV, PE, SAN, PD, proficiências e habilidades base do personagem.
            </p>
          </div>

          {/* Single-Column Vertical Class List */}
          <div className="flex flex-col gap-3">
            {ALL_CLASSES.filter((c) =>
              mode === "sobrevivente"
                ? c.id === "sobrevivente"
                : c.id !== "sobrevivente" &&
                  (!isCommunitySource(c.source) ||
                    enabledSources.includes(c.source))
            ).map((cls) => {
              const selected = effectiveClassId === cls.id;
              const clsVis = CLASS_VISUALS[cls.id];
              const ClsIcon = clsVis?.icon;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => {
                    setClassId(cls.id);
                    setTrilhaId(null);
                    setChosenSkills([]);
                    setSelectedPowerIds([]);
                    setSelectedRitualIds([]);
                  }}
                  className={cn(
                    "w-full rounded-md border border-l-[3px] px-4 py-4 text-left transition-colors space-y-3",
                    selected
                      ? "border-[#F4F4F5] border-l-[#F4F4F5] bg-[#16161C]"
                      : "border-[#22222A] border-l-[#32323E] bg-[#0D0D11] hover:border-[#32323E] hover:bg-[#111117]"
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border font-mono text-[10px]",
                          selected
                            ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#09090B]"
                            : "border-[#32323E] bg-[#09090B] text-transparent"
                        )}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                      {ClsIcon && (
                        <span
                          className={cn(
                            "inline-flex h-6 w-6 items-center justify-center rounded-md border",
                            clsVis.iconBoxCls
                          )}
                        >
                          <ClsIcon className="h-3.5 w-3.5" />
                        </span>
                      )}
                      <h3 className="font-display text-base font-bold text-[#F4F4F5]">
                        {cls.name}
                      </h3>
                      <SourceBadge source={cls.source} />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                      <Badge variant="outline">
                        PV {cls.initialPv}+VIG (+{cls.pvPerLevel}+VIG/NEX)
                      </Badge>
                      <Badge variant="outline">
                        PE {cls.initialPe}+PRE (+{cls.pePerLevel}+PRE/NEX)
                      </Badge>
                      <Badge variant="outline">
                        SAN {cls.initialSan} (+{cls.sanPerLevel}/NEX)
                      </Badge>
                    </div>
                  </div>

                  {/* Description directly below title */}
                  <p className="text-[13px] text-[#D4D4D8] leading-relaxed">
                    {cls.description}
                  </p>

                  {/* Base Ability & Proficiencies Box */}
                  <div className="rounded-sm border border-[#1E1E26] bg-[#0A0A0E] px-3.5 py-2.5 space-y-1.5 text-xs">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-[#A1A1AA]">
                      <span>
                        <strong className="text-[#F4F4F5]">Perícias:</strong>{" "}
                        {cls.defaultSkillCount}
                      </span>
                      <span>
                        <strong className="text-[#F4F4F5]">
                          Proficiências:
                        </strong>{" "}
                        {cls.baseProficiencies}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#D4D4D8] leading-relaxed pt-1 border-t border-[#181820]">
                      <strong className="font-mono text-[10px] uppercase tracking-wider text-purple-300">
                        HABILIDADE BASE · {cls.baseAbility.name}:
                      </strong>{" "}
                      {cls.baseAbility.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Single-Column Vertical Trail Selection */}
          <div className="space-y-3 pt-4 border-t border-[#22222A]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-sm font-bold text-[#F4F4F5]">
                  Trilha de {selectedClass.name} ({availableTrails.length}{" "}
                  disponíveis)
                </h3>
                <p className="text-xs text-[#8E8E9E]">
                  Cada trilha concede habilidades progressivas em NEX 10%, 40%,
                  65% e 99%.
                </p>
              </div>
              {!trilhaUnlocked && (
                <Badge variant="warning" className="text-[10px]">
                  {effectiveClassId === "sobrevivente"
                    ? "Disponível a partir do Estágio 2"
                    : "Disponível a partir de NEX 10%"}
                </Badge>
              )}
            </div>

            {trilhaUnlocked ? (() => {
              const getTrailBookGroup = (
                src?: ContentSource
              ):
                | "livro_basico"
                | "sobrevivendo_ao_horror"
                | "arquivos_secretos"
                | "suplementos"
                | "homebrew" => {
                const s = src ?? "livro_basico";
                if (s === "livro_basico") return "livro_basico";
                if (s === "sobrevivendo_ao_horror") return "sobrevivendo_ao_horror";
                if (s === "arquivos_secretos") return "arquivos_secretos";
                if (s === "homebrew") return "homebrew";
                return "suplementos";
              };

              const trailSourceMeta: {
                id:
                  | "livro_basico"
                  | "sobrevivendo_ao_horror"
                  | "arquivos_secretos"
                  | "suplementos"
                  | "homebrew";
                label: string;
                recommended?: boolean;
                icon: React.ComponentType<{ className?: string }>;
                iconCls: string;
                cover?: string;
              }[] = [
                {
                  id: "livro_basico",
                  label: "Livro Básico",
                  recommended: true,
                  icon: BookOpen,
                  iconCls: "text-emerald-400",
                  cover: BOOK_COVERS.livro_basico,
                },
                {
                  id: "sobrevivendo_ao_horror",
                  label: "Sobrevivendo ao Horror",
                  icon: Skull,
                  iconCls: "text-rose-400",
                  cover: BOOK_COVERS.sobrevivendo_ao_horror,
                },
                {
                  id: "arquivos_secretos",
                  label: "Arquivos Secretos",
                  icon: FileText,
                  iconCls: "text-amber-400",
                  cover: BOOK_COVERS.arquivos_secretos,
                },
                {
                  id: "suplementos",
                  label: "Suplementos",
                  icon: Compass,
                  iconCls: "text-purple-400",
                  cover: BOOK_COVERS.suplementos,
                },
                {
                  id: "homebrew",
                  label: "Homebrew",
                  icon: Sparkles,
                  iconCls: "text-pink-400",
                },
              ];

              const trailCounts = {
                todas: availableTrails.length,
                livro_basico: availableTrails.filter(
                  (t) => getTrailBookGroup(t.source) === "livro_basico"
                ).length,
                sobrevivendo_ao_horror: availableTrails.filter(
                  (t) => getTrailBookGroup(t.source) === "sobrevivendo_ao_horror"
                ).length,
                arquivos_secretos: availableTrails.filter(
                  (t) => getTrailBookGroup(t.source) === "arquivos_secretos"
                ).length,
                suplementos: availableTrails.filter(
                  (t) => getTrailBookGroup(t.source) === "suplementos"
                ).length,
                homebrew: availableTrails.filter(
                  (t) => getTrailBookGroup(t.source) === "homebrew"
                ).length,
              };

              const visibleTrailGroups = trailSourceMeta
                .filter((g) =>
                  trailBookTab === "todas"
                    ? trailCounts[g.id] > 0
                    : g.id === trailBookTab
                )
                .map((g) => ({
                  ...g,
                  items: availableTrails.filter(
                    (t) => getTrailBookGroup(t.source) === g.id
                  ),
                }));

              return (
                <div className="space-y-4">
                  {/* Book cards for filtering trails */}
                  <div className="flex flex-wrap items-stretch gap-2.5">
                    {trailSourceMeta.map((g) => {
                      const count = trailCounts[g.id];
                      if (count === 0) return null;
                      const active = trailBookTab === g.id;
                      const Icon = g.icon;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setTrailBookTab(g.id)}
                          className={cn(
                            "group flex w-[124px] sm:w-[132px] flex-col items-center gap-2 rounded-[3px] border p-2 text-left transition-colors",
                            active
                              ? "border-[#ECECEF] bg-[#1B1B21] text-[#ECECEF]"
                              : "border-[#292932] bg-[#141418] text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF]"
                          )}
                        >
                          <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2px] border border-[#292932] bg-[#0D0D10]">
                            {g.cover ? (
                              <>
                                <img
                                  src={g.cover}
                                  alt={g.label}
                                  loading="lazy"
                                  className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                                />
                                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                              </>
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-[#1B1B21]">
                                <Icon className={cn("h-6 w-6", g.iconCls)} />
                              </div>
                            )}
                            {g.recommended && (
                              <span className="absolute left-1.5 top-1.5 rounded-[2px] border border-emerald-500/40 bg-[#0D0D10]/85 px-1.5 py-0.5 font-mono text-[9px] leading-none font-semibold uppercase tracking-wider text-emerald-300">
                                Recomendado
                              </span>
                            )}
                          </div>
                          <div className="flex w-full flex-col items-center gap-0.5 text-center">
                            <span className="text-[11px] font-semibold leading-tight">
                              {g.label}
                            </span>
                            <span className="font-mono text-[10px] leading-none text-[#6E6E7A]">
                              {count} trilhas
                            </span>
                          </div>
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setTrailBookTab("todas")}
                      className={cn(
                        "inline-flex h-fit self-start items-center gap-1.5 rounded-[3px] border px-3 py-2 text-xs font-medium transition-colors",
                        trailBookTab === "todas"
                          ? "border-[#ECECEF] bg-[#1B1B21] text-[#ECECEF]"
                          : "border-[#292932] bg-[#141418] text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF]"
                      )}
                    >
                      <Layers className="h-3.5 w-3.5 text-[#9A9AA6]" strokeWidth={1.5} />
                      <span>Todas</span>
                      <span className="font-mono text-[10px] text-[#6E6E7A]">
                        ({trailCounts.todas})
                      </span>
                    </button>
                  </div>

                  <div className="space-y-5">
                    {visibleTrailGroups.map((group) => {
                      if (group.items.length === 0) return null;
                      const GroupIcon = group.icon;
                      return (
                        <div key={group.id} className="space-y-2.5">
                          <div className="flex items-center gap-2 border-b border-white/10 pb-1.5">
                            <GroupIcon
                              className={cn("h-3.5 w-3.5", group.iconCls)}
                            />
                            <span className="font-display text-xs font-bold uppercase tracking-wider text-zinc-200">
                              {group.label}
                            </span>
                            <span className="rounded bg-white/10 px-1.5 py-0.2 font-mono text-[10px] text-zinc-300">
                              {group.items.length}
                            </span>
                          </div>

                          <div className="flex flex-col gap-2.5">
                            {group.items.map((t) => {
                              const selected = trilhaId === t.id;
                              const isExpanded = Boolean(expandedTrailIds[t.id]);
                              return (
                                <div
                                  key={t.id}
                                  role="button"
                                  tabIndex={0}
                                  onClick={() =>
                                    setTrilhaId(selected ? null : t.id)
                                  }
                                  className={cn(
                                    "w-full rounded-md border border-l-[3px] px-4 py-3.5 text-left transition-colors space-y-2.5",
                                    selected
                                      ? "border-[#F4F4F5] border-l-[#F4F4F5] bg-[#16161C]"
                                      : "border-[#22222A] border-l-[#32323E] bg-[#0D0D11] hover:border-[#32323E] hover:bg-[#111117]"
                                  )}
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2.5 flex-wrap">
                                      <span
                                        className={cn(
                                          "flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border font-mono text-[10px]",
                                          selected
                                            ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#09090B]"
                                            : "border-[#32323E] bg-[#09090B] text-transparent"
                                        )}
                                      >
                                        <Check className="h-3 w-3" />
                                      </span>
                                      <span className="font-display text-[15px] font-bold text-[#F4F4F5]">
                                        {t.name}
                                      </span>
                                      <SourceBadge source={t.source} />
                                    </div>
                                    <div className="flex items-center gap-2">
                                    <button type="button" onClick={(e) => { e.stopPropagation(); setTrilhaId(selected ? null : t.id); }} className={cn("rounded-md border px-2 py-1 text-[10px] font-semibold", selected ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-200" : "border-white/10 text-zinc-300 hover:bg-white/5")}>{selected ? "Selecionada ✓" : "Escolher"}</button>
                                    <button type="button" aria-label={`${isExpanded ? "Recolher" : "Expandir"} trilha ${t.name}`} onClick={(e) => { e.stopPropagation(); setExpandedTrailIds((prev) => ({ ...prev, [t.id]: !isExpanded })); }} className="rounded p-1 text-zinc-400 hover:bg-white/10"><ChevronDown className={cn("h-4 w-4 transition-transform", isExpanded && "rotate-180")} /></button>
                                    {isExpanded && <div className="flex flex-wrap items-center gap-1">
                                      {t.abilitiesByNex.map((ab) => (
                                        <Badge
                                          key={`${t.id}-${ab.nex}`}
                                          variant="outline"
                                          className="font-mono text-[10px]"
                                        >
                                          {effectiveClassId === "sobrevivente"
                                            ? `Est. ${ab.nex}`
                                            : `${ab.nex}%`}{" "}
                                          · {ab.name}
                                        </Badge>
                                      ))}
                                    </div>}
                                  </div>
                                  </div>

                                  {isExpanded && <div className="space-y-1.5 rounded-sm border border-[#1E1E26] bg-[#0A0A0E] px-3.5 py-2.5">
                                    {t.abilitiesByNex.map((ab) => (
                                      <p
                                        key={`${t.id}-desc-${ab.nex}`}
                                        className="text-[12.5px] text-[#D4D4D8] leading-relaxed"
                                      >
                                        <strong className="font-mono text-[10px] uppercase tracking-wider text-purple-300">
                                          {effectiveClassId === "sobrevivente"
                                            ? `ESTÁGIO ${ab.nex}`
                                            : `NEX ${ab.nex}%`}{" "}
                                          — {ab.name}:
                                        </strong>{" "}
                                        {ab.description}
                                      </p>
                                    ))}
                                  </div>}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })() : (
              <p className="text-xs text-zinc-500">
                Você poderá escolher sua Trilha na ficha assim que atingir{" "}
                {effectiveClassId === "sobrevivente"
                  ? "o Estágio 2"
                  : "NEX 10%"}
                .
              </p>
            )}
          </div>
        </Card>
      )}

      {/* ================= STEP 5: REVISÃO ================= */}
      {step === 5 && (
        <div className="space-y-5">
          {/* Skills */}
          <Card className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-zinc-100">
                  Revise suas escolhas
                </h2>
                <p className="text-xs text-zinc-400">
                  Origem + obrigatórias da classe já incluídas. Confira perícias, poderes, rituais e resumo antes de criar. Escolha mais{" "}
                  <strong className="text-purple-300">{freeSkillQuota}</strong> perícia(s).
                </p>
                {nex >= 15 && mode === "agente" && <p className="mt-2 rounded-lg border border-purple-400/20 bg-purple-500/5 px-3 py-2 text-xs text-purple-200">Seus {milestones.classPowersCount} poderes de NEX poderão ser escolhidos livremente na aba Habilidades assim que a ficha for criada.</p>}
              </div>
              <Badge variant="purple" className="font-mono">
                {chosenSkills.length} / {freeSkillQuota} livres
              </Badge>
            </div>

            {effectiveClassId === "combatente" && (
              <div className="grid gap-3 sm:grid-cols-2 rounded-xl border border-[#242432] bg-[#0D0D14] p-3 text-xs">
                <div>
                  <span className="text-[11px] text-zinc-400 block mb-1">
                    Obrigatória de Combate:
                  </span>
                  <div className="flex gap-2">
                    {(["luta", "pontaria"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => {
                          setCombatentAtkSkill(k);
                          setChosenSkills((prev) => prev.filter((s) => s !== k));
                        }}
                        className={cn(
                          "flex-1 rounded-lg border py-1.5 font-medium",
                          combatentAtkSkill === k
                            ? "border-purple-500 bg-purple-500/20 text-purple-100"
                            : "border-[#242432] bg-[#12121A] text-zinc-400"
                        )}
                      >
                        {SKILLS_BY_KEY[k].name}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] text-zinc-400 block mb-1">
                    Obrigatória de Defesa:
                  </span>
                  <div className="flex gap-2">
                    {(["fortitude", "reflexos"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => {
                          setCombatentDefSkill(k);
                          setChosenSkills((prev) => prev.filter((s) => s !== k));
                        }}
                        className={cn(
                          "flex-1 rounded-lg border py-1.5 font-medium",
                          combatentDefSkill === k
                            ? "border-purple-500 bg-purple-500/20 text-purple-100"
                            : "border-[#242432] bg-[#12121A] text-zinc-400"
                        )}
                      >
                        {SKILLS_BY_KEY[k].name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {effectiveClassId === "predador" && (
              <div className="grid gap-3 sm:grid-cols-2 rounded-sm border border-[#22222A] bg-[#0D0D11] p-3 text-xs">
                {(
                  [
                    {
                      label: "Obrigatória (Combate):",
                      opts: ["luta", "pontaria"] as const,
                      value: combatentAtkSkill,
                      set: (k: "luta" | "pontaria") => setCombatentAtkSkill(k),
                    },
                    {
                      label: "Obrigatória (Instinto):",
                      opts: ["percepcao", "sobrevivencia"] as const,
                      value: predadorSecondSkill,
                      set: (k: "percepcao" | "sobrevivencia") =>
                        setPredadorSecondSkill(k),
                    },
                  ] as const
                ).map((grp) => (
                  <div key={grp.label}>
                    <span className="text-[11px] text-zinc-400 block mb-1">
                      {grp.label}
                    </span>
                    <div className="flex gap-2">
                      {grp.opts.map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => {
                            (grp.set as (v: typeof k) => void)(k);
                            setChosenSkills((prev) => prev.filter((s) => s !== k));
                          }}
                          className={cn(
                            "flex-1 rounded-sm border py-1.5 font-medium",
                            grp.value === k
                              ? "border-[#F4F4F5] bg-[#16161C] text-[#F4F4F5]"
                              : "border-[#22222A] bg-[#101014] text-zinc-400"
                          )}
                        >
                          {SKILLS_BY_KEY[k].name}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SKILLS_LIST.map((sk) => {
                const isLocked = lockedSkills.has(sk.key);
                const isPicked = chosenSkills.includes(sk.key);
                return (
                  <button
                    key={sk.key}
                    type="button"
                    disabled={isLocked}
                    onClick={() => toggleFreeSkill(sk.key)}
                    className={cn(
                      "flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs transition-all",
                      isLocked
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200 cursor-default"
                        : isPicked
                        ? "border-purple-500 bg-purple-600/20 text-purple-100"
                        : "border-[#242432] bg-[#0D0D14] text-zinc-400 hover:text-zinc-200"
                    )}
                  >
                    <span className="truncate">{sk.name}</span>
                    <span className="font-mono text-[10px] opacity-75">
                      {isLocked ? "AUTO" : sk.defaultAttribute}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Powers unlocked by NEX */}
          {false && milestones.classPowersCount > 0 && (
            <Card className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#22222A] pb-3">
                <div>
                  <h2 className="font-display text-base font-bold text-zinc-100">
                    Poderes por NEX ({nex}%)
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Escolha até {milestones.classPowersCount} poder(es) de Classe, Gerais ou Paranormais.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E7E]" />
                    <Input
                      value={powerSearch}
                      onChange={(e) => setPowerSearch(e.target.value)}
                      placeholder="Filtrar poderes..."
                      className="h-8 pl-8 text-xs"
                    />
                  </div>
                  <Badge variant="purple" className="font-mono shrink-0">
                    {selectedPowerIds.length} / {milestones.classPowersCount}
                  </Badge>
                </div>
              </div>
              <div className="flex flex-col gap-2 max-h-96 overflow-y-auto pr-1">
                {availablePowers
                  .filter((pw) => {
                    const q = powerSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      pw.name.toLowerCase().includes(q) ||
                      pw.description.toLowerCase().includes(q) ||
                      pw.category.toLowerCase().includes(q) ||
                      (pw.prerequisites?.toLowerCase().includes(q) ?? false)
                    );
                  })
                  .map((pw) => {
                    const picked = selectedPowerIds.includes(pw.id);
                    return (
                      <button
                        key={pw.id}
                        type="button"
                        onClick={() => togglePower(pw.id)}
                        className={cn(
                          "w-full rounded-md border border-l-[3px] px-4 py-3 text-left transition-colors space-y-1.5",
                          picked
                            ? "border-[#F4F4F5] border-l-[#F4F4F5] bg-[#16161C]"
                            : "border-[#22222A] border-l-[#32323E] bg-[#0D0D11] hover:border-[#32323E] hover:bg-[#111117]"
                        )}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={cn(
                                "flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border font-mono text-[10px]",
                                picked
                                  ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#09090B]"
                                  : "border-[#32323E] bg-[#09090B] text-transparent"
                              )}
                            >
                              <Check className="h-3 w-3" />
                            </span>
                            <span className="font-display text-sm font-bold text-[#F4F4F5]">
                              {pw.name}
                            </span>
                            <SourceBadge source={pw.source} />
                          </div>
                          <div className="flex items-center gap-1.5">
                            {pw.prerequisites && (
                              <span className="font-mono text-[10px] text-amber-300">
                                Req: {pw.prerequisites}
                              </span>
                            )}
                            <Badge variant="outline" className="text-[9px] uppercase font-mono">
                              {pw.category}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-[12.5px] text-[#D4D4D8] leading-relaxed">
                          {pw.description}
                        </p>
                      </button>
                    );
                  })}
              </div>
            </Card>
          )}

          {/* Initial Rituals for Ocultista / Devoto */}
          {(effectiveClassId === "ocultista" || effectiveClassId === "devoto") && (
            <Card className="p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#22222A] pb-3">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-purple-400" />
                  <div>
                    <h2 className="font-display text-base font-bold text-zinc-100">
                      Rituais Iniciais de{" "}
                      {effectiveClassId === "devoto"
                        ? "Devoto (Disruptura)"
                        : "Ocultista"}
                    </h2>
                    <p className="text-xs text-zinc-400">
                      {effectiveClassId === "devoto"
                        ? "2 de 1º círculo em NEX 5% + 1 a cada novo círculo desbloqueado"
                        : "3 de 1º círculo em NEX 5% + 1 por aumento de NEX"}{" "}
                      (até {milestones.maxRitualCircle}º círculo).
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E7E]" />
                    <Input
                      value={ritualSearch}
                      onChange={(e) => setRitualSearch(e.target.value)}
                      placeholder="Filtrar rituais..."
                      className="h-8 pl-8 text-xs"
                    />
                  </div>
                  <Badge variant="purple" className="font-mono shrink-0">
                    {selectedRitualIds.length} / {initialRitualQuota}
                  </Badge>
                </div>
              </div>

              <div className="flex flex-col gap-2 max-h-96 overflow-y-auto pr-1">
                {availableRituals
                  .filter((rit) => {
                    const q = ritualSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      rit.name.toLowerCase().includes(q) ||
                      rit.description.toLowerCase().includes(q) ||
                      rit.element.toLowerCase().includes(q)
                    );
                  })
                  .map((rit) => {
                    const picked = selectedRitualIds.includes(rit.id);
                    const st = ELEMENT_STYLES[rit.element];
                    return (
                      <button
                        key={rit.id}
                        type="button"
                        onClick={() => toggleRitual(rit.id)}
                        className={cn(
                          "w-full rounded-md border border-l-[3px] px-4 py-3 text-left transition-colors space-y-1.5",
                          st.borderLeft,
                          picked
                            ? "border-[#F4F4F5] bg-[#16161C]"
                            : "border-[#22222A] bg-[#0D0D11] hover:border-[#32323E] hover:bg-[#111117]"
                        )}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={cn(
                                "flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border font-mono text-[10px]",
                                picked
                                  ? "border-[#F4F4F5] bg-[#F4F4F5] text-[#09090B]"
                                  : "border-[#32323E] bg-[#09090B] text-transparent"
                              )}
                            >
                              <Check className="h-3 w-3" />
                            </span>
                            <span className="font-display text-sm font-bold text-[#F4F4F5]">
                              {rit.name}
                            </span>
                            <SourceBadge source={rit.source} />
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={cn(
                                "rounded border px-1.5 py-0.5 font-mono text-[10px]",
                                st.badge
                              )}
                            >
                              {rit.element}
                            </span>
                            <Badge variant="outline" className="font-mono text-[10px]">
                              {rit.circle}º Círculo
                            </Badge>
                          </div>
                        </div>
                        <p className="text-[12.5px] text-[#D4D4D8] leading-relaxed">
                          {rit.description}
                        </p>
                      </button>
                    );
                  })}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-2">
        <Button
          variant="outline"
          disabled={step === 1}
          onClick={() => setStep((s) => Math.max(1, s - 1))}
        >
          <ArrowLeft className="h-4 w-4" /> Anterior
        </Button>

        {step < 5 ? (
          <Button
            variant="primary"
            disabled={!canAdvance}
            onClick={() => setStep((s) => Math.min(5, s + 1))}
          >
            Próximo <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button variant="primary" onClick={handleFinish}>
            <Sparkles className="h-4 w-4" /> Criar Ficha do Agente
          </Button>
        )}
      </div>
    </div>
  );
}
