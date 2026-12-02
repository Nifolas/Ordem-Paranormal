import type {
  AgentRitual,
  RitualDamageByVersion,
  RitualDamageSpec,
  RitualVersion,
} from "@/types/ordem";

export type RitualDamageVersionKey = "normal" | "discente" | "verdadeiro";

function normalizeRitualKey(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/**
 * Catálogo oficial e de suplementos de dano consolidado por versão (Normal, Discente, Verdadeiro).
 * Regras aplicadas:
 * - "muda o dano para X" -> X
 * - "aumenta o dano em +Y" -> fórmula total consolidada (Base + Y)
 * - Discente/Verdadeiro sem alteração de dados -> herda o dano aplicável
 * - Dano apenas em Discente/Verdadeiro -> preenchido apenas nas versões aplicáveis
 */
export const RITUAL_DAMAGE_CATALOG: Record<string, RitualDamageByVersion> = {
  // ===================== LIVRO BÁSICO — 1º CÍRCULO =====================
  amaldicoar_arma: {
    normal: { damage: "1d6", damageType: "Elemental" },
    discente: { damage: "2d6", damageType: "Elemental" },
    verdadeiro: { damage: "4d6", damageType: "Elemental" },
  },
  perturbacao: {
    discente: { damage: "3d6", damageType: "Conhecimento" },
    verdadeiro: { damage: "3d6", damageType: "Conhecimento" },
  },
  eletrocussao: {
    normal: { damage: "3d6", damageType: "Energia", halfOnResist: true },
    discente: { damage: "6d6", damageType: "Energia", halfOnResist: true },
    verdadeiro: { damage: "8d6", damageType: "Energia", halfOnResist: true },
  },
  polarizacao_caotica: {
    normal: { damage: "2d6", damageType: "Impacto" },
    discente: { damage: "5d6", damageType: "Impacto" },
  },
  consumir_manancial: {
    verdadeiro: { damage: "3d6", damageType: "Morte", halfOnResist: true },
  },
  decadencia: {
    normal: { damage: "2d8+2", damageType: "Morte", halfOnResist: true },
    discente: { damage: "3d8+3", damageType: "Morte", halfOnResist: true },
    verdadeiro: { damage: "8d8+8", damageType: "Morte", halfOnResist: true },
  },

  // ===================== LIVRO BÁSICO — 2º CÍRCULO =====================
  invadir_mente: {
    normal: { damage: "6d6", damageType: "Conhecimento", halfOnResist: true },
    discente: { damage: "10d6", damageType: "Conhecimento", halfOnResist: true },
    verdadeiro: { damage: "10d6", damageType: "Conhecimento", halfOnResist: true },
  },
  chamas_do_caos: {
    normal: { damage: "3d6", damageType: "Fogo", halfOnResist: true },
    discente: { damage: "4d6", damageType: "Fogo", halfOnResist: true },
    verdadeiro: { damage: "8d6", damageType: "Fogo", halfOnResist: true },
  },
  contencao_fantasmagorica: {
    verdadeiro: { damage: "4d6", damageType: "Energia" },
  },
  dissonancia_acustica: {
    verdadeiro: { damage: "4d6", damageType: "Impacto" },
  },
  sopro_do_caos: {
    discente: { damage: "4d6", damageType: "Impacto", halfOnResist: true },
  },
  miasma_entropico: {
    normal: { damage: "4d8", damageType: "Químico", halfOnResist: true },
    discente: { damage: "6d8", damageType: "Morte", halfOnResist: true },
    verdadeiro: { damage: "6d8", damageType: "Morte", halfOnResist: true },
  },
  paradoxo: {
    normal: { damage: "6d6", damageType: "Morte", halfOnResist: true },
    discente: { damage: "4d6", damageType: "Morte", halfOnResist: true },
    verdadeiro: { damage: "13d6", damageType: "Morte", halfOnResist: true },
  },
  descarnar: {
    normal: { damage: "6d8", damageType: "Corte / Sangue", halfOnResist: true },
    discente: { damage: "10d8", damageType: "Corte / Sangue", halfOnResist: true },
    verdadeiro: { damage: "4d8", damageType: "Corte / Sangue", halfOnResist: true },
  },
  flagelo_de_sangue: {
    normal: { damage: "10d6", damageType: "Sangue", halfOnResist: true },
    discente: { damage: "10d6", damageType: "Sangue", halfOnResist: true },
    verdadeiro: { damage: "10d6", damageType: "Sangue", halfOnResist: false },
  },
  hemofagia: {
    normal: { damage: "6d6", damageType: "Sangue", halfOnResist: true },
    discente: { damage: "6d6", damageType: "Sangue", halfOnResist: true },
    verdadeiro: { damage: "4d6", damageType: "Sangue", halfOnResist: true },
  },

  // ===================== LIVRO BÁSICO — 3º CÍRCULO =====================
  transfigurar_agua: {
    discente: { damage: "10d6", damageType: "Impacto", halfOnResist: true },
    verdadeiro: { damage: "10d6", damageType: "Impacto", halfOnResist: true },
  },
  transfigurar_terra: {
    verdadeiro: { damage: "10d6", damageType: "Impacto", halfOnResist: true },
  },
  poeira_da_podridao: {
    normal: { damage: "2d8", damageType: "Morte", halfOnResist: true },
    discente: { damage: "4d8", damageType: "Morte", halfOnResist: true },
    verdadeiro: { damage: "6d8", damageType: "Morte", halfOnResist: true },
  },
  tentaculos_de_lodo: {
    normal: { damage: "4d6+4d6", damageType: "Impacto + Morte" },
    discente: { damage: "4d6+4d6", damageType: "Impacto + Morte" },
    verdadeiro: { damage: "6d6+6d6", damageType: "Impacto + Morte" },
  },
  ferver_sangue: {
    normal: { damage: "4d8", damageType: "Sangue", halfOnResist: true },
    discente: { damage: "6d8", damageType: "Sangue", halfOnResist: true },
    verdadeiro: { damage: "4d8", damageType: "Sangue", halfOnResist: true },
  },
  purgatorio: {
    normal: { damage: "6d6", damageType: "Sangue", halfOnResist: true },
    discente: { damage: "8d6", damageType: "Sangue", halfOnResist: true },
    verdadeiro: { damage: "6d6", damageType: "Sangue", halfOnResist: true },
  },
  vomitar_pestes: {
    normal: { damage: "5d12", damageType: "Sangue", halfOnResist: true },
    discente: { damage: "7d12", damageType: "Sangue", halfOnResist: true },
    verdadeiro: { damage: "5d12", damageType: "Sangue", halfOnResist: true },
  },

  // ===================== LIVRO BÁSICO — 4º CÍRCULO =====================
  inexistir: {
    normal: { damage: "10d12+10", damageType: "Conhecimento", halfOnResist: true },
    discente: { damage: "15d12+15", damageType: "Conhecimento", halfOnResist: true },
    verdadeiro: { damage: "20d12+20", damageType: "Conhecimento", halfOnResist: true },
  },
  deflagracao_de_energia: {
    normal: { damage: "3d10x10", damageType: "Energia", halfOnResist: true },
    discente: { damage: "3d10x10", damageType: "Energia", halfOnResist: true },
    verdadeiro: { damage: "4d10x10", damageType: "Energia", halfOnResist: true },
  },
  convocar_o_algoz: {
    normal: { damage: "6d6", damageType: "Morte" },
    discente: { damage: "6d6", damageType: "Morte" },
    verdadeiro: { damage: "6d6", damageType: "Morte" },
  },
  fim_inevitavel: {
    normal: { damage: "100", damageType: "Morte", halfOnResist: true },
    discente: { damage: "100", damageType: "Morte", halfOnResist: true },
    verdadeiro: { damage: "150", damageType: "Morte", halfOnResist: true },
  },
  conhecendo_o_medo: {
    normal: { damage: "10d6", damageType: "Mental" },
  },
  lamina_do_medo: {
    normal: { damage: "10d8", damageType: "Medo" },
  },
  presenca_do_medo: {
    normal: { damage: "5d8+5d8", damageType: "Mental + Medo", halfOnResist: true },
  },

  // ===================== SUPLEMENTOS — RITUAIS SUPERIORES & GUIA COMPLEMENTAR =====================
  rs_retornar_do_inferno: {
    normal: { damage: "1d10", damageType: "Sangue" },
  },
  rs_apocaliptica_instabilidade: {
    normal: { damage: "3d10+10", damageType: "Energia", halfOnResist: true },
  },
  gc1_encontro_anacronico: {
    normal: { damage: "1d10", damageType: "Morte" },
    discente: { damage: "2d8", damageType: "Morte" },
  },
  gc1_memento_mori: {
    normal: { damage: "2d12", damageType: "Morte" },
    verdadeiro: { damage: "1d8", damageType: "Morte" },
  },
  gc1_visita_ao_estige: {
    normal: { damage: "1d12", damageType: "Mental" },
    verdadeiro: { damage: "2d8", damageType: "Mental", halfOnResist: true },
  },
  gc1_agonia_controlada: {
    normal: { damage: "5d10", damageType: "Sangue / Mental", halfOnResist: true },
    discente: { damage: "6d12", damageType: "Sangue / Mental", halfOnResist: true },
    verdadeiro: { damage: "5d10", damageType: "Sangue / Mental", halfOnResist: true },
  },
  gc1_empatia_sanguinea: {
    normal: { damage: "1d4", damageType: "Sangue" },
    verdadeiro: { damage: "1d4", damageType: "Sangue" },
  },
  gc1_sangue_latejante: {
    normal: { damage: "1d12", damageType: "Químico", halfOnResist: true },
    verdadeiro: { damage: "2d6", damageType: "Químico", halfOnResist: true },
  },

  // ===================== SUPLEMENTOS — MISTÉRIOS DO OUTRO LADO =====================
  mol_barreira_do_medo: {
    normal: { damage: "1d10", damageType: "Mental" },
    discente: { damage: "1d10", damageType: "Mental" },
  },
  mol_aposta_insana: {
    normal: { damage: "1d6", damageType: "Mental" },
  },
  mol_onda_de_choque: {
    discente: { damage: "2d8", damageType: "Energia", halfOnResist: true },
    verdadeiro: { damage: "4d8", damageType: "Energia", halfOnResist: true },
  },
  mol_armadilha_mortal: {
    normal: { damage: "2d8", damageType: "Morte" },
    discente: { damage: "3d8", damageType: "Morte" },
    verdadeiro: { damage: "4d8", damageType: "Morte" },
  },
  mol_acordo_de_sangue: {
    normal: { damage: "6d6+20", damageType: "Sangue", halfOnResist: true },
  },
  mol_reescrever_destino: {
    normal: { damage: "4d6+15", damageType: "Mental", halfOnResist: true },
  },
  mol_manipular_as_regras: {
    normal: { damage: "1d8+6", damageType: "Energia / Mental" },
  },
  mol_controlar_membrana: {
    normal: { damage: "4d6+30", damageType: "Mental", halfOnResist: true },
  },

  // ===================== SUPLEMENTOS — GRIMÓRIO DO CATACLISMA =====================
  gdc_inundar_sinapses: {
    normal: { damage: "1d8+2", damageType: "Mental", halfOnResist: true },
    discente: { damage: "2d8+4", damageType: "Mental" },
    verdadeiro: {
      damage: "4d8+8+2d8",
      damageType: "Mental + Conhecimento",
      halfOnResist: true,
    },
  },
  gdc_maldicao_midas: {
    discente: { damage: "1d4", damageType: "Mental" },
    verdadeiro: { damage: "2d10+10", damageType: "Conhecimento", halfOnResist: true },
  },
  gdc_aurora_surreal: {
    normal: { damage: "1d6+1d6", damageType: "Energia + Mental" },
    discente: { damage: "1d8+1d8", damageType: "Energia + Mental" },
    verdadeiro: { damage: "2d6", damageType: "Energia" },
  },
  gdc_sonorizacao_caotica: {
    verdadeiro: { damage: "3d6", damageType: "Mental" },
  },
  gdc_rejeitar_cicatrizacao: {
    normal: { damage: "3d8+3", damageType: "Morte", halfOnResist: true },
    discente: { damage: "5d8+5", damageType: "Morte", halfOnResist: true },
    verdadeiro: { damage: "7d8+7", damageType: "Morte", halfOnResist: false },
  },
  gdc_atrelamento_sentimental: {
    normal: { damage: "1d8", damageType: "Sangue" },
    verdadeiro: { damage: "1d8+2", damageType: "Sangue" },
  },
  gdc_mutacao_demoniaca: {
    normal: { damage: "1d6", damageType: "Sangue" },
    discente: { damage: "2d6", damageType: "Sangue" },
    verdadeiro: { damage: "2d10", damageType: "Sangue" },
  },
  gdc_cristalizacao_dimensional: {
    normal: { damage: "2d4", damageType: "Mental" },
    discente: { damage: "3d6", damageType: "Energia / Mental" },
    verdadeiro: { damage: "6d6+2d6", damageType: "Energia + Mental" },
  },
  gdc_corvos_odin: {
    normal: { damage: "2d6", damageType: "Conhecimento" },
    discente: { damage: "2d6", damageType: "Conhecimento" },
    verdadeiro: { damage: "3d8", damageType: "Conhecimento" },
  },
  gdc_astros_nut: {
    normal: { damage: "2d6", damageType: "Energia" },
    discente: { damage: "3d6", damageType: "Energia" },
    verdadeiro: { damage: "3d6", damageType: "Energia" },
  },
  gdc_ceifar_apodrecido: {
    normal: { damage: "4d8", damageType: "Morte", halfOnResist: true },
    discente: { damage: "6d8", damageType: "Morte", halfOnResist: true },
    verdadeiro: { damage: "10d8", damageType: "Morte", halfOnResist: true },
  },
  gdc_peconha_metifica: {
    verdadeiro: { damage: "3d12", damageType: "Químico", halfOnResist: true },
  },
  gdc_espinhos_dolorosos: {
    normal: { damage: "1d8+2", damageType: "Sangue" },
    discente: { damage: "1d12+4", damageType: "Sangue" },
    verdadeiro: { damage: "1d20+10", damageType: "Sangue" },
  },
  gdc_amaldicoar_medonho: {
    normal: { damage: "1d6", damageType: "Medo" },
    discente: { damage: "2d6", damageType: "Medo" },
    verdadeiro: { damage: "4d6", damageType: "Medo" },
  },
  gdc_medo_enigmatico: {
    normal: { damage: "1d6", damageType: "Mental" },
  },
  gdc_contencao_espelhada: {
    normal: { damage: "4d6", damageType: "Conhecimento / Mental" },
    verdadeiro: { damage: "2d6", damageType: "Conhecimento" },
  },
  gdc_corrente_explosiva: {
    normal: { damage: "1d10x5", damageType: "Energia", halfOnResist: true },
    verdadeiro: { damage: "1d10x10", damageType: "Energia", halfOnResist: true },
  },
  gdc_psicodelia_disforme: {
    normal: { damage: "6d6", damageType: "Energia" },
  },
  gdc_convocar_comensais: {
    normal: { damage: "3d10", damageType: "Morte", halfOnResist: true },
    discente: { damage: "3d10", damageType: "Morte", halfOnResist: true },
    verdadeiro: { damage: "3d10", damageType: "Morte", halfOnResist: false },
  },
  gdc_pintura_do_fim: {
    normal: { damage: "2d6", damageType: "Mental" },
  },
  gdc_raizes_putrefes: {
    normal: { damage: "8d8", damageType: "Morte", halfOnResist: true },
    discente: { damage: "8d8+8", damageType: "Morte", halfOnResist: true },
    verdadeiro: { damage: "10d10+10", damageType: "Morte", halfOnResist: true },
  },
  gdc_jardim_carmesim: {
    normal: { damage: "3d6", damageType: "Sangue" },
  },
  gdc_vermes_parasitados: {
    normal: { damage: "3d10", damageType: "Sangue", halfOnResist: true },
    discente: { damage: "3d10", damageType: "Sangue", halfOnResist: true },
    verdadeiro: { damage: "3d10", damageType: "Sangue", halfOnResist: true },
  },
  gdc_voodoo_sanguinario: {
    normal: { damage: "7d4", damageType: "Sangue" },
  },
  gdc_conter_realidade: {
    verdadeiro: { damage: "1d4", damageType: "Mental" },
  },
  gdc_julgamento_magisterio: {
    normal: { damage: "7d10", damageType: "Conhecimento" },
    verdadeiro: { damage: "7d10", damageType: "Conhecimento" },
  },
  gdc_oblivio: {
    normal: { damage: "12d12+12", damageType: "Mental" },
    discente: { damage: "16d12+16", damageType: "Mental" },
    verdadeiro: { damage: "20d12+20", damageType: "Mental" },
  },
  gdc_incinerar_alma: {
    normal: { damage: "3d6", damageType: "Energia" },
    discente: { damage: "3d6", damageType: "Energia" },
    verdadeiro: { damage: "3d6", damageType: "Energia" },
  },
  gdc_mudanca_gravitacional: {
    normal: { damage: "6d6", damageType: "Impacto" },
    discente: { damage: "6d6+10d8", damageType: "Impacto + Energia" },
    verdadeiro: { damage: "6d6", damageType: "Impacto" },
  },
  gdc_raio_zeus: {
    normal: { damage: "12d6", damageType: "Energia" },
    verdadeiro: { damage: "12d10", damageType: "Energia" },
  },
  gdc_transformacao_ignea: {
    normal: { damage: "10d6", damageType: "Energia", halfOnResist: true },
    verdadeiro: { damage: "10d6", damageType: "Energia", halfOnResist: true },
  },
  gdc_era_movedica: {
    normal: { damage: "1d10", damageType: "Morte" },
    verdadeiro: { damage: "2d10", damageType: "Morte" },
  },
  gdc_parasita_paradoxal: {
    normal: { damage: "8d10+10d8", damageType: "Morte + Mental" },
    verdadeiro: { damage: "10d12+12d10", damageType: "Morte + Mental" },
  },
  gdc_besta_controlada: {
    normal: { damage: "6d8+6", damageType: "Sangue" },
  },
  gdc_explodir_sangue: {
    normal: { damage: "10d20", damageType: "Sangue", halfOnResist: true },
    verdadeiro: { damage: "15d20", damageType: "Sangue", halfOnResist: true },
  },
  gdc_ilusao_de_medo: {
    normal: { damage: "8d10", damageType: "Mental" },
  },
};

/**
 * Índice secundário por nome normalizado (para fallback em fichas antigas salvas
 * cujo ID foi gerado como `rit-...` ou diferente do ID do compêndio).
 */
const CATALOG_BY_NAME: Record<string, RitualDamageByVersion> = Object.fromEntries(
  Object.entries(RITUAL_DAMAGE_CATALOG).map(([key, spec]) => {
    const stripped = key.replace(/^(rs|gc1|mol|gdc|as\d+)_/, "");
    return [stripped, spec];
  })
);

export function ritualVersionToKey(
  version: RitualVersion
): RitualDamageVersionKey {
  if (version === "Discente") return "discente";
  if (version === "Verdadeira") return "verdadeiro";
  return "normal";
}

export function ritualVersionLabel(version: RitualVersion): string {
  if (version === "Verdadeira") return "Verdadeiro";
  return version;
}

/**
 * Busca a entrada de dano do catálogo por ID exato ou nome normalizado.
 */
export function lookupCatalogRitualDamage(
  ritual: Pick<AgentRitual, "id" | "name">
): RitualDamageByVersion | undefined {
  if (RITUAL_DAMAGE_CATALOG[ritual.id]) {
    return RITUAL_DAMAGE_CATALOG[ritual.id];
  }
  const normId = normalizeRitualKey(ritual.id);
  if (RITUAL_DAMAGE_CATALOG[normId]) {
    return RITUAL_DAMAGE_CATALOG[normId];
  }
  const normName = normalizeRitualKey(ritual.name);
  return RITUAL_DAMAGE_CATALOG[normName] ?? CATALOG_BY_NAME[normName];
}

/**
 * Anexa `damageByVersion` do catálogo ao ritual estático sem sobrescrever nada já definido.
 */
export function attachCatalogDamage<T extends AgentRitual>(ritual: T): T {
  if (ritual.damageByVersion) return ritual;
  const catalog = lookupCatalogRitualDamage(ritual);
  if (!catalog) return ritual;
  return {
    ...ritual,
    damageByVersion: catalog,
  };
}

/**
 * Fallback seguro para rituais 100% customizados / homebrew sem `damageByVersion`:
 * extrai uma fórmula de dano apenas se o texto indicar explicitamente dano (e nunca d20 de teste).
 */
function extractSafeFallbackDamage(
  text: string | undefined,
  ritual: Pick<AgentRitual, "element" | "resistance">
): RitualDamageSpec | null {
  if (!text) return null;
  // Ignora textos puramente de cura ou PV temporário sem palavra "dano"
  if (!/\bdano\b/i.test(text)) return null;
  const match = text.match(
    /(\d+d(?:4|6|8|10|12)(?:[x*]\d+)?(?:\s*[+-]\s*(?:\d+d(?:4|6|8|10|12)|\d+))*)/i
  );
  if (!match) return null;
  const formula = match[1].replace(/\s+/g, "");
  const halfOnResist = /metade/i.test(ritual.resistance) || /metade/i.test(text);
  return {
    damage: formula,
    damageType: ritual.element !== "Variável" ? ritual.element : "Paranormal",
    halfOnResist,
  };
}

/**
 * Resolve o dano efetivo de um ritual para uma versão específica:
 * 1) `ritual.damageByVersion[ver]` (edição manual do jogador ou homebrew — sempre preservada)
 * 2) Catálogo oficial/suplementos por ID ou Nome (fallback transparente para fichas antigas)
 * 3) Extração segura para rituais customizados sem estrutura
 */
export function resolveRitualDamage(
  ritual: AgentRitual,
  version: RitualVersion
): RitualDamageSpec | null {
  const key = ritualVersionToKey(version);

  // 1) Se o jogador/homebrew definiu damageByVersion neste ritual, respeita integralmente
  if (ritual.damageByVersion) {
    const explicit = ritual.damageByVersion[key];
    if (explicit?.damage?.trim()) {
      return {
        damage: explicit.damage.trim(),
        damageType:
          explicit.damageType?.trim() ||
          (ritual.element !== "Variável" ? ritual.element : "Paranormal"),
        halfOnResist:
          explicit.halfOnResist ??
          /metade/i.test(ritual.resistance ?? ""),
      };
    }
    // Se damageByVersion existe mas não tem essa versão, não inventa se foi explicitamente editado vazio,
    // exceto se o objeto estiver totalmente vazio (ex.: legado `{}`)
    const hasAnyExplicit = Boolean(
      ritual.damageByVersion.normal?.damage?.trim() ||
        ritual.damageByVersion.discente?.damage?.trim() ||
        ritual.damageByVersion.verdadeiro?.damage?.trim()
    );
    if (hasAnyExplicit) return null;
  }

  // 2) Fallback automático ao catálogo para fichas já salvas no Supabase / localStorage
  const catalog = lookupCatalogRitualDamage(ritual);
  if (catalog) {
    const spec = catalog[key];
    if (!spec?.damage?.trim()) return null;
    return {
      damage: spec.damage.trim(),
      damageType:
        spec.damageType?.trim() ||
        (ritual.element !== "Variável" ? ritual.element : "Paranormal"),
      halfOnResist:
        spec.halfOnResist ?? /metade/i.test(ritual.resistance ?? ""),
    };
  }

  // 3) Fallback seguro para rituais totalmente customizados (homebrew antigo)
  const versionText =
    version === "Discente"
      ? ritual.discente
      : version === "Verdadeira"
      ? ritual.verdadeira
      : ritual.description;
  return extractSafeFallbackDamage(versionText, ritual);
}

/**
 * Aplica um bônus numérico extra (ex.: ritual.damageBonus ou bônus de item) à fórmula.
 */
export function applyDamageBonusToFormula(
  formula: string,
  extraBonus: number
): string {
  const clean = formula.trim();
  if (!extraBonus || !Number.isFinite(extraBonus)) return clean;
  const rounded = Math.trunc(extraBonus);
  if (rounded === 0) return clean;
  return rounded > 0 ? `${clean}+${rounded}` : `${clean}-${Math.abs(rounded)}`;
}
