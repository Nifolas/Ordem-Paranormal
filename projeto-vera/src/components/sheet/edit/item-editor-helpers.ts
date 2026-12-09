import type {
  AgentAttack,
  AppliedModification,
  InventoryItem,
  ItemSheetBonusTarget,
} from "@/types/ordem";
import { generateId } from "@/lib/utils";

export interface KnownModEffects {
  attackBonus: number;
  damageBonus: number;
  threatRangeReduction: number; // ex.: Perigosa +2 margem => reduz threatRange em 2 (20 -> 18)
  extraDiceStep: number; // ex.: Calibre Grosso (+1 dado base)
  defenseBonus: number; // ex.: Reforçada (+2 Defesa)
  spaceDelta: number; // ex.: Discreta (-1 espaço)
  accessorySkillUpgrade: boolean; // ex.: Aprimorada (+5 na perícia)
  labels: string[];
}

function normMod(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/**
 * Calcula efeitos mecânicos padrão de modificações oficiais de Ordem Paranormal.
 */
export function computeKnownModEffects(
  mods: readonly AppliedModification[] | undefined
): KnownModEffects {
  const res: KnownModEffects = {
    attackBonus: 0,
    damageBonus: 0,
    threatRangeReduction: 0,
    extraDiceStep: 0,
    defenseBonus: 0,
    spaceDelta: 0,
    accessorySkillUpgrade: false,
    labels: [],
  };

  for (const mod of mods ?? []) {
    const k = normMod(mod.name);
    if (k.includes("certeira")) {
      res.attackBonus += 2;
      res.labels.push("Certeira (+2 Ataque)");
    } else if (k.includes("alongada")) {
      res.attackBonus += 2;
      res.labels.push("Alongada (+2 Ataque)");
    } else if (k.includes("cruel")) {
      res.damageBonus += 2;
      res.labels.push("Cruel (+2 Dano)");
    } else if (k.includes("perigosa")) {
      res.threatRangeReduction += 2;
      res.labels.push("Perigosa (+2 Margem)");
    } else if (k.includes("mira laser")) {
      res.threatRangeReduction += 2;
      res.labels.push("Mira Laser (+2 Margem)");
    } else if (k.includes("calibre grosso")) {
      res.extraDiceStep += 1;
      res.labels.push("Calibre Grosso (+1 dado)");
    } else if (k.includes("reforcada")) {
      res.defenseBonus += 2;
      res.spaceDelta += 1;
      res.labels.push("Reforçada (+2 Defesa, +1 esp.)");
    } else if (k.includes("blindada")) {
      res.spaceDelta += 1;
      res.labels.push("Blindada (RD 5, +1 esp.)");
    } else if (k.includes("discreta") || k.includes("discreto")) {
      res.spaceDelta -= 1;
      res.labels.push("Discreta (-1 espaço)");
    } else if (k.includes("aprimorada") || k.includes("aprimorado")) {
      res.accessorySkillUpgrade = true;
      res.labels.push("Aprimorado (+5 Perícia)");
    }
  }

  return res;
}

export interface ModifiedItemPreview {
  finalSpaces: number;
  damageFormula?: string;
  attackBonusDelta: number;
  damageBonusDelta: number;
  threatRange?: number;
  critMultiplier?: number;
  finalDefense?: number;
  finalRd?: number;
  accessoryBonusLabel?: string;
  effectLabels: string[];
}

/**
 * Calcula uma prévia legível dos atributos finais do item com as modificações aplicadas.
 */
export function computeModifiedItemPreview(
  item: InventoryItem
): ModifiedItemPreview {
  const mods = item.modifications ?? [];
  const effects = computeKnownModEffects(mods);
  const hasBlindada = mods.some((m) => normMod(m.name).includes("blindada"));
  const hasFuncao = mods.some((m) => normMod(m.name).includes("funcao adicional"));

  const minSpaces = item.spaces > 0 ? 1 : 0;
  const finalSpaces = Math.max(
    minSpaces,
    Number(((item.spaces ?? 0) + effects.spaceDelta).toFixed(1))
  );

  const damageFormula = item.damageFormula
    ? effects.extraDiceStep > 0
      ? bumpBaseDiceFormula(item.damageFormula, effects.extraDiceStep)
      : item.damageFormula
    : undefined;

  const threatRange =
    item.threatRange !== undefined
      ? Math.max(1, Math.min(20, item.threatRange - effects.threatRangeReduction))
      : undefined;

  const finalDefense =
    item.defenseBonus !== undefined || effects.defenseBonus > 0
      ? (item.defenseBonus ?? 0) + effects.defenseBonus
      : undefined;

  const finalRd =
    hasBlindada
      ? Math.max(5, item.rdBonus ?? 0)
      : item.rdBonus !== undefined && item.rdBonus > 0
      ? item.rdBonus
      : undefined;

  let accessoryBonusLabel: string | undefined;
  if (effects.accessorySkillUpgrade && hasFuncao) {
    accessoryBonusLabel = "+5 perícia + 2ª perícia";
  } else if (effects.accessorySkillUpgrade) {
    accessoryBonusLabel = "+5 na perícia (era +2)";
  } else if (hasFuncao) {
    accessoryBonusLabel = "+2 em 2ª perícia";
  }

  return {
    finalSpaces,
    damageFormula,
    attackBonusDelta: effects.attackBonus,
    damageBonusDelta: effects.damageBonus,
    threatRange,
    critMultiplier: item.critMultiplier,
    finalDefense,
    finalRd,
    accessoryBonusLabel,
    effectLabels: effects.labels,
  };
}

function bumpBaseDiceFormula(formula: string, extraDice: number): string {
  if (extraDice <= 0) return formula;
  return formula.replace(/^(\d+)d(\d+)/i, (_m, count, sides) => {
    const next = Math.max(1, Number(count) + extraDice);
    return `${next}d${sides}`;
  });
}

/**
 * Constrói ou atualiza um `AgentAttack` sincronizado com uma arma do inventário,
 * preservando o `id` existente para nunca duplicar entradas na aba Combate.
 */
export function buildSyncedAttackFromWeapon(
  item: InventoryItem,
  existingAttack?: AgentAttack
): AgentAttack {
  const modEffects = computeKnownModEffects(item.modifications);
  const baseFormula = item.damageFormula?.trim() || existingAttack?.damageFormula || "1d6";
  const finalFormula =
    modEffects.extraDiceStep > 0
      ? bumpBaseDiceFormula(baseFormula, modEffects.extraDiceStep)
      : baseFormula;

  const baseThreat = item.threatRange ?? existingAttack?.threatRange ?? 20;
  const finalThreat = Math.max(
    1,
    Math.min(20, baseThreat - modEffects.threatRangeReduction)
  );

  const defaultSkill =
    item.skill ??
    (item.weaponSubtype === "Fogo" || item.weaponSubtype === "Disparo"
      ? "pontaria"
      : "luta");

  const modSummary =
    (item.modifications?.length ?? 0) + (item.curses?.length ?? 0) > 0
      ? [
          ...(item.modifications ?? []).map((m) => m.name),
          ...(item.curses ?? []).map((c) => `${c.name} (${c.element})`),
        ].join(", ")
      : "";

  return {
    ...(existingAttack ?? {}),
    id: existingAttack?.id ?? item.linkedAttackId ?? generateId("atk"),
    name: item.subtitle?.trim() ? `${item.name} — ${item.subtitle.trim()}` : item.name,
    skill: defaultSkill,
    attributeOverride: item.attackAttribute ?? existingAttack?.attributeOverride,
    attackBonus: (item.attackBonus ?? 0) + modEffects.attackBonus,
    damageFormula: finalFormula,
    damageBonus: (item.damageBonus ?? 0) + modEffects.damageBonus,
    damageType: item.damageType?.trim() || existingAttack?.damageType || "Impacto",
    threatRange: finalThreat,
    critMultiplier: item.critMultiplier ?? existingAttack?.critMultiplier ?? 2,
    range: item.weaponRange ?? existingAttack?.range ?? "Corpo a corpo",
    notes:
      [item.masterNotes?.trim(), modSummary].filter(Boolean).join(" · ") ||
      existingAttack?.notes,
  };
}

export const BONUS_TARGET_OPTIONS: {
  value: ItemSheetBonusTarget;
  label: string;
  unit?: string;
}[] = [
  { value: "skill", label: "Perícia específica" },
  { value: "defense", label: "Defesa" },
  { value: "dodge", label: "Esquiva" },
  { value: "block", label: "Bloqueio (RD)" },
  { value: "carry", label: "Carga Máxima (espaços)" },
  { value: "max_pv", label: "PV Máximo" },
  { value: "max_pe", label: "PE Máximo" },
  { value: "max_san", label: "SAN Máxima" },
  { value: "displacement", label: "Deslocamento (m)" },
  { value: "ritual_dt", label: "DT de Rituais" },
  { value: "attack", label: "Ataque Geral" },
  { value: "damage", label: "Dano Geral" },
  { value: "rd", label: "RD por Tipo de Dano" },
];

export const DAMAGE_TYPE_SUGGESTIONS = [
  "Corte",
  "Impacto",
  "Perfuração",
  "Balístico",
  "Fogo",
  "Eletricidade",
  "Frio",
  "Químico",
  "Mental",
  "Sangue",
  "Morte",
  "Conhecimento",
  "Energia",
  "Medo",
];
