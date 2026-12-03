import type {
  AgentRitual,
  ParanormalElement,
  RitualVersion,
} from "@/types/ordem";
import { CONDITIONS } from "@/data/conditions";
import {
  resolveRitualDamage,
  ritualVersionLabel,
  ritualVersionToKey,
  type RitualDamageVersionKey,
} from "@/lib/ritual-damage";

export type RitualRollKind = "damage" | "heal" | "temp_pv" | "none";

export type RitualTargetScope =
  | "personal"
  | "ally_or_self"
  | "offensive"
  | "drain";

export interface ParsedRitualEffect {
  ritualId: string;
  ritualName: string;
  element: ParanormalElement;
  version: RitualVersion;
  versionLabel: string;
  effectiveTarget: string;
  effectiveDuration: string;
  resistance: string;
  targetScope: RitualTargetScope;
  rollKind: RitualRollKind;
  rollFormula?: string;
  rollLabel?: string;
  damageType?: string;
  halfOnResist?: boolean;
  /** Em rituais de drenagem (ex.: Hemofagia), fração do dano recuperada pelo conjurador. */
  drainHealFraction?: number;
  /** Se a drenagem gera PV temporários em vez de cura normal (ex.: Consumir Manancial Verdadeiro). */
  drainGrantsTempPv?: boolean;
  /** IDs de condições oficiais do catálogo CONDITIONS que o ritual aplica. */
  officialConditionIds: string[];
  officialConditionNames: string[];
  /** Bônus/buffs claros para exibição e aplicação rápida na aba Condições. */
  buffs: string[];
  /** Consequências narrativas ou mecânicas (ex.: "Alvo envelhece 1 ano"). */
  sideEffects: string[];
  /** Identificador e rótulo estável para salvar na seção Condições (evitando duplicação). */
  sheetEffect?: {
    id: string;
    label: string;
    description: string;
  };
  /** True quando o ritual tem rolagem ou efeito/buff/condição relevante para o pop-up de resultado. */
  hasActionablePopup: boolean;
}

interface RitualVersionOverride {
  targetScope?: RitualTargetScope;
  effectiveTarget?: string;
  effectiveDuration?: string;
  rollKind?: RitualRollKind;
  rollFormula?: string;
  rollLabel?: string;
  damageType?: string;
  halfOnResist?: boolean;
  drainHealFraction?: number;
  drainGrantsTempPv?: boolean;
  officialConditionIds?: string[];
  buffs?: string[];
  sideEffects?: string[];
  sheetEffectLabel?: string;
}

type RitualOverrideEntry = Partial<
  Record<RitualDamageVersionKey, RitualVersionOverride>
>;

function normalizeKey(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/**
 * Mapa de overrides manuais para os rituais mais usados e casos especiais,
 * garantindo precisão máxima em Normal, Discente e Verdadeiro.
 */
export const RITUAL_EFFECT_OVERRIDES: Record<string, RitualOverrideEntry> = {
  cicatrizacao: {
    normal: {
      targetScope: "ally_or_self",
      effectiveTarget: "1 ser (toque)",
      effectiveDuration: "Instantânea",
      rollKind: "heal",
      rollFormula: "3d8+3",
      rollLabel: "Cura de PV",
      sideEffects: ["Alvo envelhece 1 ano"],
      sheetEffectLabel: "Cicatrização (Envelheceu 1 ano)",
    },
    discente: {
      targetScope: "ally_or_self",
      effectiveTarget: "1 ser (toque)",
      effectiveDuration: "Instantânea",
      rollKind: "heal",
      rollFormula: "5d8+5",
      rollLabel: "Cura de PV",
      sideEffects: ["Alvo envelhece 1 ano"],
      sheetEffectLabel: "Cicatrização (Envelheceu 1 ano)",
    },
    verdadeiro: {
      targetScope: "ally_or_self",
      effectiveTarget: "Seres escolhidos (alcance curto)",
      effectiveDuration: "Instantânea",
      rollKind: "heal",
      rollFormula: "7d8+7",
      rollLabel: "Cura de PV",
      sideEffects: ["Alvo envelhece 1 ano"],
      sheetEffectLabel: "Cicatrização (Envelheceu 1 ano)",
    },
  },

  armadura_de_sangue: {
    normal: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["+5 na Defesa (acumula com proteção normal)"],
      sheetEffectLabel: "Armadura de Sangue (+5 Defesa)",
    },
    discente: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["+10 na Defesa", "RD 5 (balístico, corte, impacto, perfuração)"],
      sheetEffectLabel: "Armadura de Sangue (+10 Def · RD 5)",
    },
    verdadeiro: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["+15 na Defesa", "RD 10 físico"],
      sheetEffectLabel: "Armadura de Sangue (+15 Def · RD 10)",
    },
  },

  tela_de_ruido: {
    normal: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena (ou instantânea como reação)",
      rollKind: "temp_pv",
      rollFormula: "30",
      rollLabel: "PV Temporários",
      buffs: ["30 PV temporários contra dano físico (ou RD 15 como reação)"],
      sheetEffectLabel: "Tela de Ruído (30 PV Temp)",
    },
    discente: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena (ou instantânea como reação)",
      rollKind: "temp_pv",
      rollFormula: "60",
      rollLabel: "PV Temporários",
      buffs: ["60 PV temporários contra dano físico (ou RD 30 como reação)"],
      sheetEffectLabel: "Tela de Ruído Discente (60 PV Temp)",
    },
    verdadeiro: {
      targetScope: "ally_or_self",
      effectiveTarget: "1 ser ou esfera protetora de 9m (alcance curto)",
      effectiveDuration: "Cena",
      rollKind: "temp_pv",
      rollFormula: "30",
      rollLabel: "PV Temporários",
      buffs: ["Proteção em alcance curto ou esfera protetora de 9m"],
      sheetEffectLabel: "Tela de Ruído Verdadeiro",
    },
  },

  coincidencia_forcada: {
    normal: {
      targetScope: "ally_or_self",
      effectiveTarget: "1 ser (alcance curto)",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["+2 em testes de perícia"],
      sheetEffectLabel: "Coincidência Forçada (+2 Perícias)",
    },
    discente: {
      targetScope: "ally_or_self",
      effectiveTarget: "Aliados à escolha no alcance curto",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["+2 em testes de perícia para aliados no alcance"],
      sheetEffectLabel: "Coincidência Forçada (+2 Perícias)",
    },
    verdadeiro: {
      targetScope: "ally_or_self",
      effectiveTarget: "Aliados à escolha no alcance curto",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["+5 em testes de perícia para aliados no alcance"],
      sheetEffectLabel: "Coincidência Forçada (+5 Perícias)",
    },
  },

  fortalecimento_sensorial: {
    normal: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["+1d20 em Investigação, Luta, Percepção e Pontaria"],
      sheetEffectLabel: "Fortalecimento Sensorial (+1d20)",
    },
    discente: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: [
        "+1d20 em Investigação, Luta, Percepção, Pontaria e Reflexos",
        "Inimigos sofrem -1d20 para atacar você",
      ],
      sheetEffectLabel: "Fortalecimento Sensorial Discente",
    },
    verdadeiro: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: [
        "Imune a desprevenido e flanqueado",
        "+10 em Percepção",
      ],
      sheetEffectLabel: "Fortalecimento Sensorial Verdadeiro",
    },
  },

  terceiro_olho: {
    normal: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["Enxerga auras paranormais (elemento e intensidade) em alcance longo"],
      sheetEffectLabel: "Terceiro Olho (Auras)",
    },
    discente: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "1 dia",
      rollKind: "none",
      buffs: ["Enxerga auras paranormais por 1 dia"],
      sheetEffectLabel: "Terceiro Olho (1 dia)",
    },
    verdadeiro: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["Enxerga auras paranormais, seres e objetos invisíveis"],
      sheetEffectLabel: "Terceiro Olho (Ver Invisível)",
    },
  },

  embaralhar: {
    normal: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["3 cópias ilusórias (+6 na Defesa; -2 por ataque errado)"],
      sheetEffectLabel: "Embaralhar (+6 Defesa · 3 cópias)",
    },
    discente: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["5 cópias ilusórias (+10 na Defesa)"],
      sheetEffectLabel: "Embaralhar (+10 Defesa · 5 cópias)",
    },
    verdadeiro: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["8 cópias ilusórias (+16 na Defesa) e bônus em Reflexos"],
      sheetEffectLabel: "Embaralhar (+16 Defesa · 8 cópias)",
    },
  },

  hemofagia: {
    normal: {
      targetScope: "drain",
      effectiveTarget: "1 ser (toque)",
      effectiveDuration: "Instantânea",
      rollKind: "damage",
      rollFormula: "6d6",
      rollLabel: "Dano de Sangue",
      damageType: "Sangue",
      halfOnResist: true,
      drainHealFraction: 0.5,
      buffs: ["Você recupera PV iguais à metade do dano causado"],
    },
    discente: {
      targetScope: "drain",
      effectiveTarget: "1 ser (ataque corpo a corpo)",
      effectiveDuration: "Instantânea",
      rollKind: "damage",
      rollFormula: "6d6",
      rollLabel: "Dano de Sangue",
      damageType: "Sangue",
      halfOnResist: true,
      drainHealFraction: 0.5,
      buffs: [
        "Soma ao ataque corpo a corpo",
        "Você recupera PV iguais à metade do dano causado",
      ],
    },
    verdadeiro: {
      targetScope: "drain",
      effectiveTarget: "Área de 6m ao redor",
      effectiveDuration: "Instantânea",
      rollKind: "damage",
      rollFormula: "4d6",
      rollLabel: "Dano de Sangue",
      damageType: "Sangue",
      halfOnResist: true,
      drainHealFraction: 0.5,
      buffs: ["Afeta todos em 6m e recupera metade do dano total em PV"],
    },
  },

  decadencia: {
    normal: {
      targetScope: "offensive",
      effectiveTarget: "1 ser (toque)",
      effectiveDuration: "Instantânea",
      rollKind: "damage",
      rollFormula: "2d8+2",
      rollLabel: "Dano de Morte",
      damageType: "Morte",
      halfOnResist: true,
    },
    discente: {
      targetScope: "offensive",
      effectiveTarget: "1 ser (ataque corpo a corpo)",
      effectiveDuration: "Instantânea",
      rollKind: "damage",
      rollFormula: "3d8+3",
      rollLabel: "Dano de Morte",
      damageType: "Morte",
      halfOnResist: true,
      buffs: ["Soma +3d8+3 de Morte ao ataque corpo a corpo com arma"],
    },
    verdadeiro: {
      targetScope: "offensive",
      effectiveTarget: "Explosão de 6m ao redor",
      effectiveDuration: "Instantânea",
      rollKind: "damage",
      rollFormula: "8d8+8",
      rollLabel: "Dano de Morte",
      damageType: "Morte",
      halfOnResist: true,
    },
  },

  odio_incontrolavel: {
    normal: {
      targetScope: "ally_or_self",
      effectiveTarget: "1 pessoa (toque)",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["+2 em ataques e dano corpo a corpo", "RD físico 5"],
      sideEffects: ["Alvo não pode fazer ações que exijam calma/concentração"],
      sheetEffectLabel: "Ódio Incontrolável (+2 CaC · RD 5)",
    },
    discente: {
      targetScope: "ally_or_self",
      effectiveTarget: "1 pessoa (toque)",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: [
        "+2 em ataques e dano corpo a corpo · RD físico 5",
        "+1 ataque corpo a corpo extra ao usar ação Agredir",
      ],
      sideEffects: ["Alvo não pode fazer ações que exijam calma/concentração"],
      sheetEffectLabel: "Ódio Incontrolável Discente",
    },
    verdadeiro: {
      targetScope: "ally_or_self",
      effectiveTarget: "1 pessoa (toque)",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["+5 em ataques e dano corpo a corpo", "Metade de dano físico"],
      sideEffects: ["Alvo não pode fazer ações que exijam calma/concentração"],
      sheetEffectLabel: "Ódio Incontrolável Verdadeiro",
    },
  },

  protecao_contra_rituais: {
    normal: {
      targetScope: "ally_or_self",
      effectiveTarget: "1 ser (toque)",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["RD paranormal 5", "+5 em testes de resistência contra rituais e criaturas"],
      sheetEffectLabel: "Proteção contra Rituais (RD 5 · +5 Res)",
    },
    discente: {
      targetScope: "ally_or_self",
      effectiveTarget: "Até 5 seres tocados",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["RD paranormal 5", "+5 em resistências para até 5 seres"],
      sheetEffectLabel: "Proteção contra Rituais (RD 5 · +5 Res)",
    },
    verdadeiro: {
      targetScope: "ally_or_self",
      effectiveTarget: "Até 5 seres tocados",
      effectiveDuration: "Cena",
      rollKind: "none",
      buffs: ["RD paranormal 10", "+10 em testes de resistência"],
      sheetEffectLabel: "Proteção contra Rituais (RD 10 · +10 Res)",
    },
  },

  contato_paranormal: {
    normal: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "1 dia",
      rollKind: "none",
      buffs: ["Reserva de 6d6 de auxílio do Outro Lado (gasta 1d6 por teste de perícia)"],
      sideEffects: ["Se cair 6 no dado de auxílio, perde 2 SAN"],
      sheetEffectLabel: "Contato Paranormal (6d6 auxílio)",
    },
    discente: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "1 dia",
      rollKind: "none",
      buffs: ["Reserva de 6d8 de auxílio do Outro Lado"],
      sideEffects: ["Se cair 8 no dado de auxílio, perde 3 SAN"],
      sheetEffectLabel: "Contato Paranormal (6d8 auxílio)",
    },
    verdadeiro: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "1 dia",
      rollKind: "none",
      buffs: ["Reserva de 6d12 de auxílio do Outro Lado"],
      sideEffects: ["Se cair 12 no dado de auxílio, perde 5 SAN"],
      sheetEffectLabel: "Contato Paranormal (6d12 auxílio)",
    },
  },

  consumir_manancial: {
    normal: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "temp_pv",
      rollFormula: "3d6",
      rollLabel: "PV Temporários",
      buffs: ["Recebe 3d6 PV temporários até o fim da cena"],
    },
    discente: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "temp_pv",
      rollFormula: "6d6",
      rollLabel: "PV Temporários",
      buffs: ["Recebe 6d6 PV temporários até o fim da cena"],
    },
    verdadeiro: {
      targetScope: "drain",
      effectiveTarget: "Área de 6m ao redor",
      effectiveDuration: "Instantânea",
      rollKind: "damage",
      rollFormula: "3d6",
      rollLabel: "Dano de Morte",
      damageType: "Morte",
      halfOnResist: true,
      drainHealFraction: 1,
      drainGrantsTempPv: true,
      buffs: ["Você ganha PV temporários iguais ao dano causado"],
    },
  },

  forma_monstruosa: {
    normal: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "temp_pv",
      rollFormula: "30",
      rollLabel: "PV Temporários",
      buffs: ["Tamanho Grande", "+5 em ataques e dano corpo a corpo"],
      sideEffects: ["Não pode falar nem conjurar rituais"],
      sheetEffectLabel: "Forma Monstruosa (+5 CaC)",
    },
    discente: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "temp_pv",
      rollFormula: "50",
      rollLabel: "PV Temporários",
      buffs: ["Tamanho Grande", "+10 em ataques e dano corpo a corpo"],
      sideEffects: ["Não pode falar nem conjurar rituais"],
      sheetEffectLabel: "Forma Monstruosa Discente (+10 CaC)",
    },
    verdadeiro: {
      targetScope: "personal",
      effectiveTarget: "Você",
      effectiveDuration: "Cena",
      rollKind: "temp_pv",
      rollFormula: "80",
      rollLabel: "PV Temporários",
      buffs: ["Tamanho Grande", "+15 em ataques e dano corpo a corpo", "RD 15"],
      sideEffects: ["Não pode falar nem conjurar rituais"],
      sheetEffectLabel: "Forma Monstruosa Verdadeiro (+15 CaC · RD 15)",
    },
  },
};

function lookupOverride(
  ritual: AgentRitual,
  verKey: RitualDamageVersionKey
): RitualVersionOverride | undefined {
  const byId = RITUAL_EFFECT_OVERRIDES[ritual.id];
  if (byId?.[verKey]) return byId[verKey];
  const byName = RITUAL_EFFECT_OVERRIDES[normalizeKey(ritual.name)];
  return byName?.[verKey];
}

function extractOfficialConditions(text: string): {
  ids: string[];
  names: string[];
} {
  const norm = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  const ids: string[] = [];
  const names: string[] = [];

  for (const cond of CONDITIONS) {
    const condNorm = cond.nome
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
    // Evita falsos positivos muito curtos ou que aparecem só como "evita/imune a <condição>"
    if (condNorm.length < 4) continue;
    const regex = new RegExp(`\\b${condNorm}\\b`, "i");
    if (regex.test(norm)) {
      const immuneRegex = new RegExp(`imune\\s+a[^.;]*\\b${condNorm}\\b`, "i");
      if (!immuneRegex.test(norm)) {
        ids.push(cond.id);
        names.push(cond.nome);
      }
    }
  }
  return { ids, names };
}

function extractSideEffects(combinedText: string): string[] {
  const out: string[] = [];
  const ageMatch = combinedText.match(/envelhece\s+(\d+\s*anos?|1\s*ano)/i);
  if (ageMatch) {
    out.push(`Alvo envelhece ${ageMatch[1]}`);
  }
  const sanPermMatch = combinedText.match(/(-?\d+\s*SAN\s*permanente|perde\s+\d+\s*SAN\s*permanente)/i);
  if (sanPermMatch) {
    out.push(sanPermMatch[1]);
  }
  return out;
}

function extractBuffSummaries(text: string): string[] {
  const buffs: string[] = [];
  const defMatch = text.match(/(\+\d+\s*(?:na\s+)?Defesa)/i);
  if (defMatch) buffs.push(defMatch[1]);
  const rdMatch = text.match(/(RD\s+(?:f[íi]sic[oa]\s+|paranormal\s+)?\d+)/i);
  if (rdMatch) buffs.push(rdMatch[1]);
  const skillBonusMatch = text.match(
    /(\+\d+(?:d20)?\s+em\s+testes?\s+[^.;,]+)/i
  );
  if (skillBonusMatch) buffs.push(skillBonusMatch[1].trim());
  const attrBonusMatch = text.match(/(\+\d+\s+em\s+(?:AGI|FOR|INT|PRE|VIG)[^.;,]*)/i);
  if (attrBonusMatch) buffs.push(attrBonusMatch[1].trim());
  return buffs;
}

function detectTempPvFormula(text: string): string | undefined {
  // Procura "3d6 PV temporários", "30 PV temporários", "+50 PV temporários"
  const diceMatch = text.match(
    /(\d+d(?:4|6|8|10|12)(?:\s*[+-]\s*\d+)?)\s*PV\s+tempor[áa]rios?/i
  );
  if (diceMatch) return diceMatch[1].replace(/\s+/g, "");

  const flatMatch = text.match(/\+?(\d+)\s*PV\s+tempor[áa]rios?/i);
  if (flatMatch) return flatMatch[1];

  return undefined;
}

function detectHealFormula(text: string): string | undefined {
  // Nunca confundir com PV temporários
  const cleaned = text.replace(
    /(\d+d\d+(?:\s*[+-]\s*\d+)?|\d+)\s*PV\s+tempor[áa]rios?/gi,
    ""
  );
  const healMatch = cleaned.match(
    /(?:cura|recupera)\s+(\d+d(?:4|6|8|10|12)(?:\s*[+-]\s*\d+)?|\d+)\s*PV/i
  );
  if (healMatch) return healMatch[1].replace(/\s+/g, "");
  return undefined;
}

function inferEffectiveTargetAndScope(
  ritual: AgentRitual,
  versionText: string,
  rollKind: RitualRollKind
): { effectiveTarget: string; targetScope: RitualTargetScope } {
  const lowerVer = versionText.toLowerCase();
  const baseRange = (ritual.range || "").toLowerCase();
  const baseTarget = (ritual.target || "").toLowerCase();
  const resLower = (ritual.resistance || "").toLowerCase();

  let effectiveTarget = ritual.target || ritual.range || "—";

  // Verifica se o aprimoramento alterou o alvo/alcance
  if (/pessoal\s*\/\s*voc[êe]/i.test(lowerVer)) {
    effectiveTarget = "Você (pessoal)";
  } else if (/aliados?\s+(?:à|a)\s+escolha/i.test(lowerVer)) {
    effectiveTarget = "Aliados à escolha no alcance";
  } else if (/seres\s+escolhidos/i.test(lowerVer)) {
    effectiveTarget = "Seres escolhidos no alcance";
  } else if (/at[ée]\s+\d+\s+(?:seres|pessoas|aliados)/i.test(lowerVer)) {
    const m = versionText.match(/at[ée]\s+\d+\s+(?:seres|pessoas|aliados)/i);
    if (m) effectiveTarget = m[0];
  }

  const effLower = effectiveTarget.toLowerCase();
  const isPersonal =
    effLower.includes("você") ||
    effLower.includes("voce") ||
    effLower.includes("pessoal") ||
    (baseRange.includes("pessoal") &&
      (baseTarget.includes("você") || baseTarget.includes("voce")));

  if (rollKind === "damage") {
    return { effectiveTarget, targetScope: "offensive" };
  }

  if (isPersonal) {
    return { effectiveTarget, targetScope: "personal" };
  }

  // Cura, PV temporários ou buff sem resistência hostil em "1 ser / 1 pessoa / 1 aliado / seres"
  const hasHostileResistance =
    resLower.length > 0 &&
    !resLower.includes("nenhuma") &&
    !resLower.includes("nenhum");

  if (
    rollKind === "heal" ||
    rollKind === "temp_pv" ||
    (!hasHostileResistance &&
      /(?:ser|pessoa|aliado|alvo)/i.test(effLower))
  ) {
    return { effectiveTarget, targetScope: "ally_or_self" };
  }

  return { effectiveTarget, targetScope: "offensive" };
}

/**
 * Analisa um ritual e a forma selecionada (Normal, Discente ou Verdadeiro),
 * combinando o mapa de overrides manuais com o parser híbrido anti-falso-positivo.
 */
export function parseRitualCastEffect(
  ritual: AgentRitual,
  version: RitualVersion
): ParsedRitualEffect {
  const verKey = ritualVersionToKey(version);
  const verLabel = ritualVersionLabel(version);
  const override = lookupOverride(ritual, verKey);

  const versionSpecificText =
    version === "Discente"
      ? ritual.discente || ritual.description
      : version === "Verdadeira"
      ? ritual.verdadeira || ritual.description
      : ritual.description;

  const combinedText =
    version === "Normal"
      ? ritual.description
      : `${ritual.description} ${versionSpecificText}`;

  // 1) Determina tipo numérico e fórmula (respeitando sempre override e edições manuais)
  let rollKind: RitualRollKind = override?.rollKind ?? "none";
  let rollFormula = override?.rollFormula;
  let rollLabel = override?.rollLabel;
  let damageType = override?.damageType;
  let halfOnResist = override?.halfOnResist;

  // Se o jogador editou explicitamente o dano na ficha, prioriza a edição manual
  const explicitDamage = ritual.damageByVersion?.[verKey];
  if (explicitDamage?.damage?.trim()) {
    rollKind = "damage";
    rollFormula = explicitDamage.damage.trim();
    damageType =
      explicitDamage.damageType?.trim() ||
      (ritual.element !== "Variável" ? ritual.element : "Paranormal");
    rollLabel = `Dano de ${damageType}`;
    halfOnResist =
      explicitDamage.halfOnResist ?? /metade/i.test(ritual.resistance ?? "");
  } else if (!override) {
    // Fallback híbrido: 1) PV temporários, 2) Cura, 3) Dano catalogado/extraído
    const tempPv =
      detectTempPvFormula(versionSpecificText) ??
      (version === "Normal" ? undefined : detectTempPvFormula(ritual.description));
    const heal =
      detectHealFormula(versionSpecificText) ??
      (version === "Normal" ? undefined : detectHealFormula(ritual.description));
    const damageSpec = resolveRitualDamage(ritual, version);

    if (damageSpec) {
      rollKind = "damage";
      rollFormula = damageSpec.damage;
      damageType = damageSpec.damageType;
      rollLabel = damageType ? `Dano de ${damageType}` : "Dano do Ritual";
      halfOnResist = damageSpec.halfOnResist;
    } else if (tempPv) {
      rollKind = "temp_pv";
      rollFormula = tempPv;
      rollLabel = "PV Temporários";
    } else if (heal) {
      rollKind = "heal";
      rollFormula = heal;
      rollLabel = "Cura de PV";
    }
  }

  // 2) Alvo efetivo e natureza
  const inferredTarget = inferEffectiveTargetAndScope(
    ritual,
    versionSpecificText,
    rollKind
  );
  const effectiveTarget =
    override?.effectiveTarget ?? inferredTarget.effectiveTarget;
  const targetScope = override?.targetScope ?? inferredTarget.targetScope;

  // 3) Duração efetiva
  let effectiveDuration = override?.effectiveDuration ?? (ritual.duration || "—");
  if (!override?.effectiveDuration && version !== "Normal") {
    const durMatch = versionSpecificText.match(
      /dura[çc][ãa]o\s+(sustentada|cena|1\s+dia|permanente|\d+\s+rodadas?)/i
    );
    if (durMatch) effectiveDuration = durMatch[1];
  }

  // 4) Condições oficiais, buffs e efeitos colaterais
  const detectedConds = extractOfficialConditions(versionSpecificText);
  const officialConditionIds =
    override?.officialConditionIds ?? detectedConds.ids;
  const officialConditionNames = officialConditionIds
    .map((id) => CONDITIONS.find((c) => c.id === id)?.nome)
    .filter((n): n is string => Boolean(n));

  const buffs = override?.buffs ?? extractBuffSummaries(versionSpecificText);
  const sideEffects =
    override?.sideEffects ?? extractSideEffects(combinedText);

  // 5) Efeito customizado estável para a aba Condições (para buffs/efeitos colaterais de self/ally)
  let sheetEffect: ParsedRitualEffect["sheetEffect"];
  const shouldCreateSheetEffect =
    (targetScope === "personal" || targetScope === "ally_or_self") &&
    (Boolean(override?.sheetEffectLabel) ||
      buffs.length > 0 ||
      sideEffects.length > 0);

  if (shouldCreateSheetEffect) {
    const label =
      override?.sheetEffectLabel ??
      (sideEffects.length > 0
        ? `${ritual.name} (${sideEffects[0]})`
        : `${ritual.name}${buffs[0] ? ` (${buffs[0]})` : ""}`);
    const description = [...buffs, ...sideEffects].join(" · ") || versionSpecificText;
    sheetEffect = {
      id: `rit_fx_${normalizeKey(ritual.name)}_${verKey}`,
      label,
      description,
    };
  }

  const hasActionablePopup =
    rollKind !== "none" ||
    buffs.length > 0 ||
    officialConditionIds.length > 0 ||
    sideEffects.length > 0 ||
    Boolean(sheetEffect);

  return {
    ritualId: ritual.id,
    ritualName: ritual.name,
    element: ritual.element,
    version,
    versionLabel: verLabel,
    effectiveTarget,
    effectiveDuration,
    resistance: ritual.resistance || "Nenhuma",
    targetScope,
    rollKind,
    rollFormula,
    rollLabel,
    damageType,
    halfOnResist,
    drainHealFraction: override?.drainHealFraction,
    drainGrantsTempPv: override?.drainGrantsTempPv,
    officialConditionIds,
    officialConditionNames,
    buffs,
    sideEffects,
    sheetEffect,
    hasActionablePopup,
  };
}
