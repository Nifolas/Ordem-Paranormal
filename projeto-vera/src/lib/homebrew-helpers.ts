import type {
  AgentClassId,
  AttributeKey,
  Threat,
  TrailAbility,
  TrailDefinition,
} from "@/types/ordem";

export interface TrailMilestoneSpec {
  nex: number;
  label: string;
  required: boolean;
}

export interface TrailMilestoneDraft {
  name: string;
  description: string;
}

export type TrailMilestoneMap = Record<number, TrailMilestoneDraft>;

export const STANDARD_TRAIL_MILESTONES: TrailMilestoneSpec[] = [
  { nex: 10, label: "NEX 10%", required: true },
  { nex: 40, label: "NEX 40%", required: false },
  { nex: 65, label: "NEX 65%", required: false },
  { nex: 99, label: "NEX 99%", required: false },
];

export const SURVIVOR_TRAIL_MILESTONES: TrailMilestoneSpec[] = [
  { nex: 2, label: "Estágio 2", required: true },
  { nex: 4, label: "Estágio 4", required: false },
];

export function getTrailMilestoneSpecs(
  classId: AgentClassId
): TrailMilestoneSpec[] {
  return classId === "sobrevivente"
    ? SURVIVOR_TRAIL_MILESTONES
    : STANDARD_TRAIL_MILESTONES;
}

export function createEmptyTrailMilestones(
  classId: AgentClassId
): TrailMilestoneMap {
  const map: TrailMilestoneMap = {};
  for (const spec of getTrailMilestoneSpecs(classId)) {
    map[spec.nex] = { name: "", description: "" };
  }
  return map;
}

export function extractTrailMilestoneMap(
  trail: Pick<TrailDefinition, "classId" | "abilitiesByNex">
): TrailMilestoneMap {
  const map = createEmptyTrailMilestones(trail.classId);
  for (const ab of trail.abilitiesByNex ?? []) {
    map[ab.nex] = {
      name: ab.name ?? "",
      description: ab.description ?? "",
    };
  }
  return map;
}

export function buildTrailAbilitiesByNex(
  classId: AgentClassId,
  milestones: TrailMilestoneMap
): TrailAbility[] {
  const specs = getTrailMilestoneSpecs(classId);
  const result: TrailAbility[] = [];

  for (const spec of specs) {
    const draft = milestones[spec.nex];
    if (!draft) continue;
    const name = draft.name.trim();
    const description = draft.description.trim();
    if (!name && !description) continue;
    result.push({
      nex: spec.nex,
      name: name || `Habilidade (${spec.label})`,
      description,
    });
  }

  return result.sort((a, b) => a.nex - b.nex);
}

// ==================== CREATURE / THREAT HELPERS ====================

const DEFAULT_CREATURE_SKILLS: { name: string; dice: number; bonus: number }[] =
  [
    { name: "Fortitude", dice: 2, bonus: 5 },
    { name: "Reflexos", dice: 2, bonus: 5 },
    { name: "Vontade", dice: 2, bonus: 5 },
    { name: "Iniciativa", dice: 2, bonus: 5 },
    { name: "Percepção", dice: 2, bonus: 5 },
  ];

export function clampThreatPv(nextPv: number, maxPv: number): number {
  const safeMax = Math.max(1, Math.floor(Number(maxPv) || 1));
  const safeNext = Math.floor(Number(nextPv) || 0);
  return Math.max(0, Math.min(safeMax, safeNext));
}

export function isThreatBloodied(pvAtual: number, pvMax: number): boolean {
  const safeMax = Math.max(1, Math.floor(Number(pvMax) || 1));
  return pvAtual > 0 && pvAtual <= Math.floor(safeMax / 2);
}

export function normalizeHomebrewThreat(threat: Threat): Threat {
  const pvMax = Math.max(1, Math.floor(Number(threat.pv) || 1));
  const pvAtual =
    typeof threat.pvAtual === "number" && Number.isFinite(threat.pvAtual)
      ? clampThreatPv(threat.pvAtual, pvMax)
      : pvMax;

  const attrs: Record<AttributeKey, number> = {
    AGI: Number(threat.attributes?.AGI ?? 2) || 0,
    FOR: Number(threat.attributes?.FOR ?? 2) || 0,
    INT: Number(threat.attributes?.INT ?? 1) || 0,
    PRE: Number(threat.attributes?.PRE ?? 2) || 0,
    VIG: Number(threat.attributes?.VIG ?? 2) || 0,
  };

  const saves = {
    fortitude: Number(threat.saves?.fortitude ?? 5) || 0,
    reflexos: Number(threat.saves?.reflexos ?? 5) || 0,
    vontade: Number(threat.saves?.vontade ?? 5) || 0,
  };

  const existingSkills = Array.isArray(threat.skills) ? threat.skills : [];
  const skills =
    existingSkills.length > 0
      ? existingSkills.map((s) => ({
          name: s.name || "Perícia",
          dice: Number.isFinite(s.dice) ? s.dice : 2,
          bonus: Number.isFinite(s.bonus) ? s.bonus : 0,
        }))
      : [
          { name: "Fortitude", dice: Math.max(1, attrs.VIG), bonus: saves.fortitude },
          { name: "Reflexos", dice: Math.max(1, attrs.AGI), bonus: saves.reflexos },
          { name: "Vontade", dice: Math.max(1, attrs.PRE), bonus: saves.vontade },
          { name: "Iniciativa", dice: Math.max(1, attrs.AGI), bonus: saves.reflexos },
          { name: "Percepção", dice: Math.max(1, attrs.PRE), bonus: saves.vontade },
        ];

  return {
    ...threat,
    pv: pvMax,
    pvAtual,
    defense: Number(threat.defense ?? 15) || 0,
    vd: Math.max(0, Number(threat.vd ?? 20) || 0),
    size: threat.size || "Médio",
    type: threat.type || "Criatura",
    displacement: threat.displacement || "9m",
    resistances: threat.resistances ?? "",
    vulnerabilities: threat.vulnerabilities ?? "",
    immunities: threat.immunities ?? "",
    secondaryTags: threat.secondaryTags ?? "",
    enigmaOfFear: threat.enigmaOfFear ?? "",
    description: threat.description ?? "",
    gmNotes: threat.gmNotes ?? "",
    imageUrl: threat.imageUrl ?? "",
    disturbingPresence: {
      dt: Number(threat.disturbingPresence?.dt ?? 15) || 0,
      damage: threat.disturbingPresence?.damage || "2d6",
      nexImmunity:
        threat.disturbingPresence?.nexImmunity !== undefined
          ? Number(threat.disturbingPresence.nexImmunity) || 0
          : undefined,
    },
    attributes: attrs,
    saves,
    skills: skills.length > 0 ? skills : DEFAULT_CREATURE_SKILLS,
    attacks: Array.isArray(threat.attacks) ? threat.attacks : [],
    abilities: Array.isArray(threat.abilities) ? threat.abilities : [],
    isHomebrew: true,
    source: threat.source ?? "homebrew",
  };
}

export function parseCritSpec(spec: string): {
  threatRange: number;
  critMultiplier: number;
} {
  const cleaned = spec.trim().toLowerCase();
  const match = cleaned.match(/(\d{1,2})\s*\/\s*x\s*(\d+)/);
  if (match) {
    return {
      threatRange: Math.max(2, Math.min(20, Number(match[1]) || 20)),
      critMultiplier: Math.max(2, Math.min(5, Number(match[2]) || 2)),
    };
  }
  const singleMult = cleaned.match(/x\s*(\d+)/);
  if (singleMult) {
    return {
      threatRange: 20,
      critMultiplier: Math.max(2, Math.min(5, Number(singleMult[1]) || 2)),
    };
  }
  return { threatRange: 20, critMultiplier: 2 };
}

export function formatCritSpec(threatRange: number, critMultiplier: number): string {
  const safeRange = Math.max(2, Math.min(20, Math.floor(threatRange || 20)));
  const safeMult = Math.max(2, Math.min(5, Math.floor(critMultiplier || 2)));
  return `${safeRange}/x${safeMult}`;
}

export function parseAttackTestFormula(formula: string): {
  diceCount: number;
  testBonus: number;
} {
  const cleaned = formula.replace(/\s+/g, "").toLowerCase();
  const full = cleaned.match(/^(-?\d+)d20([+-]\d+)?$/);
  if (full) {
    return {
      diceCount: Math.max(0, Number(full[1]) || 0),
      testBonus: full[2] ? Number(full[2]) || 0 : 0,
    };
  }
  const bonusOnly = cleaned.match(/^([+-]?\d+)$/);
  if (bonusOnly) {
    return {
      diceCount: 2,
      testBonus: Number(bonusOnly[1]) || 0,
    };
  }
  return { diceCount: 2, testBonus: 0 };
}

export interface ThreatD20RollResult {
  diceRolled: number[];
  chosen: number;
  mode: "highest" | "lowest";
  bonus: number;
  total: number;
  isCrit: boolean;
  isNat20: boolean;
  isNat1: boolean;
}

export function rollThreatD20Test(
  diceCount: number,
  bonus = 0,
  threatRange = 20,
  rng: () => number = Math.random
): ThreatD20RollResult {
  const rollD20 = () => Math.floor(rng() * 20) + 1;
  const isPenalty = diceCount <= 0;
  const count = isPenalty ? 2 : Math.min(12, Math.floor(diceCount));
  const diceRolled: number[] = [];
  for (let i = 0; i < count; i++) {
    diceRolled.push(rollD20());
  }
  const mode: "highest" | "lowest" = isPenalty ? "lowest" : "highest";
  const chosen = isPenalty ? Math.min(...diceRolled) : Math.max(...diceRolled);
  const total = chosen + bonus;

  return {
    diceRolled,
    chosen,
    mode,
    bonus,
    total,
    isCrit: chosen >= threatRange,
    isNat20: chosen === 20,
    isNat1: chosen === 1,
  };
}

export interface ThreatDamageRollResult {
  diceRolled: number[];
  bonus: number;
  total: number;
  partsSummary: string;
}

/**
 * Interpreta fórmulas de dano como "2d10+10", "3d6+5 + 2d6 Sangue", "4d8-2".
 * No crítico, multiplica a quantidade de dados pelo multiplicador (regra oficial de Ordem Paranormal).
 */
export function rollThreatDamageFormula(
  formula: string,
  critMultiplier = 1,
  rng: () => number = Math.random
): ThreatDamageRollResult {
  const safeMult = Math.max(1, Math.floor(critMultiplier || 1));
  const diceRolled: number[] = [];
  let bonus = 0;
  const summaryParts: string[] = [];

  // Extrai termos de dados (XdY) e bônus planos (+N / -N)
  const tokenRegex = /([+-]?\s*\d+\s*d\s*\d+)|([+-]\s*\d+)|(^|\s)(\d+)(?=\s|$)/gi;
  const normalized = formula.trim();

  // Remove texto de tipos de dano entre termos para evitar confundir números extras, preservando XdY e +/-N
  const diceRegex = /([+-]?)\s*(\d+)\s*d\s*(\d+)/gi;
  let match: RegExpExecArray | null;
  let stripped = normalized;

  while ((match = diceRegex.exec(normalized)) !== null) {
    const sign = match[1] === "-" ? -1 : 1;
    const baseCount = Math.max(1, Number(match[2]) || 1);
    const faces = Math.max(2, Number(match[3]) || 6);
    const effectiveCount = baseCount * safeMult;
    const termRolls: number[] = [];
    for (let i = 0; i < effectiveCount; i++) {
      const val = (Math.floor(rng() * faces) + 1) * sign;
      termRolls.push(val);
      diceRolled.push(val);
    }
    summaryParts.push(
      `${sign < 0 ? "-" : ""}${effectiveCount}d${faces} [${termRolls.map((r) => Math.abs(r)).join(", ")}]`
    );
    stripped = stripped.replace(match[0], " ");
  }

  // Agora soma modificadores numéricos isolados (+10, -2, etc.)
  const flatRegex = /([+-])\s*(\d+)/g;
  while ((match = flatRegex.exec(stripped)) !== null) {
    const sign = match[1] === "-" ? -1 : 1;
    const val = Number(match[2]) || 0;
    bonus += sign * val;
  }

  // Caso a fórmula seja apenas um número fixo (ex: "12")
  if (diceRolled.length === 0 && bonus === 0 && /^\d+$/.test(normalized)) {
    bonus = Number(normalized) || 0;
  }

  // Fallback se nada casou
  void tokenRegex;
  const diceSum = diceRolled.reduce((acc, n) => acc + n, 0);
  const total = Math.max(0, diceSum + bonus);
  const bonusStr =
    bonus !== 0 ? ` ${bonus > 0 ? "+" : "-"} ${Math.abs(bonus)}` : "";

  return {
    diceRolled,
    bonus,
    total,
    partsSummary:
      summaryParts.length > 0
        ? `${summaryParts.join(" + ")}${bonusStr}`
        : `${total}`,
  };
}
