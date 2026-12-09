import type {
  AppliedCurse,
  AppliedModification,
  CurseDefinition,
  InventoryItem,
  ModificationDefinition,
  ModificationTarget,
} from "@/types/ordem";
import { BASE_ITEMS } from "@/data/equipment";
import { canAddCurseToItem, normalizeItemCategoryType } from "@/lib/ordem-rules";

export type ProtectionSubtype = "protecao_leve" | "protecao_pesada" | "escudo";

export type AmmoSubtype =
  | "balas_curtas"
  | "balas_longas"
  | "cartuchos"
  | "flechas"
  | "combustivel"
  | "foguete"
  | "outro";

export interface ItemModContext {
  target: ModificationTarget | null;
  /** Rótulo legível exibido no modal (ex.: "Arma Corpo a Corpo", "Proteção Leve"). */
  label: string;
  protectionSubtype?: ProtectionSubtype;
  ammoSubtype?: AmmoSubtype;
  /** Arma de fogo automática (de fábrica ou por possuir Ferrolho Automático). */
  isAutomatic?: boolean;
  /** Arma de fogo automática de fábrica (sem precisar de Ferrolho Automático). */
  isNativelyAutomatic?: boolean;
  /** Arma corpo a corpo de uma mão ou leve. */
  isOneHandedMelee?: boolean;
  /** Câmera de Aura Paranormal (para Lente de Revelação). */
  isAuraCamera?: boolean;
  /** Fuzil de Assalto ou Espingarda (para Lançador de Granadas). */
  isRifleOrShotgun?: boolean;
  /** Proteção Ultra Leve ou Escudo Pequeno (restrição de Espinhosa). */
  isUltraLightOrSmallShield?: boolean;
}

export interface EvaluatedModification {
  mod: ModificationDefinition;
  appliedCount: number;
  canApply: boolean;
  blockedReason?: string;
  maxApplications: number;
}

export interface EvaluatedCurse {
  curse: CurseDefinition;
  applied: boolean;
  canApply: boolean;
  blockedReason?: string;
}

export interface ModificationGroup {
  key: string;
  label: string;
  description: string;
  mods: ModificationDefinition[];
}

function normalizeText(value: string | undefined | null): string {
  return (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const BASE_ITEMS_BY_ID = new Map<string, InventoryItem>(
  BASE_ITEMS.map((it) => [it.id, it])
);

const BASE_ITEMS_BY_NAME = new Map<string, InventoryItem>(
  BASE_ITEMS.map((it) => [normalizeText(it.name), it])
);

function findBaseCatalogMatch(item: InventoryItem): InventoryItem | undefined {
  if (item.id && BASE_ITEMS_BY_ID.has(item.id)) {
    return BASE_ITEMS_BY_ID.get(item.id);
  }
  const byName = BASE_ITEMS_BY_NAME.get(normalizeText(item.name));
  if (byName) return byName;
  return undefined;
}

function countAppliedMod(
  mods: readonly AppliedModification[] | undefined,
  modId: string,
  modName?: string
): number {
  if (!mods || mods.length === 0) return 0;
  const normId = normalizeText(modId);
  const normName = modName ? normalizeText(modName) : "";
  return mods.filter((m) => {
    const mId = normalizeText(m.id);
    if (mId === normId || mId.startsWith(`${normId}__`)) return true;
    if (normName && normId !== "discreta" && normId !== "discreta_prot" && normId !== "discreto_acess") {
      const mName = normalizeText(m.name);
      if (mName === normName || mName.startsWith(`${normName} (`)) return true;
    }
    return false;
  }).length;
}

function hasModByIdOrName(
  mods: readonly AppliedModification[] | undefined,
  ids: string[],
  nameTokens: string[]
): boolean {
  if (!mods || mods.length === 0) return false;
  return mods.some((m) => {
    const mId = normalizeText(m.id);
    const mName = normalizeText(m.name);
    if (ids.some((id) => mId === id || mId.startsWith(`${id}__`))) return true;
    return nameTokens.some((tok) => mName === tok || mName.startsWith(`${tok} (`));
  });
}

const FIREARM_NAME_RE =
  /\b(pistola|revolver|fuzil|espingarda|escopeta|submetralhadora|metralhadora|bazuca|lanca-chamas|lanca chamas|rifle|sniper|dmr|mosquete|arcabuz|canhao|lancador de granadas|lanca-granadas|lanca-nitrogenio)\b/;

const FIREARM_AMMO_RE =
  /\b(balas?\s*curtas?|balas?\s*longas?|cartuchos?|combustivel|foguetes?|granadas?\s*40mm)\b/;

const DISPARO_RE = /\b(arco|besta|balestra|estilingue|funda|flechas?|virotes?)\b/;

/**
 * Detecta com precisão o alvo de modificações e subtipos de qualquer item do inventário
 * (incluindo itens legados salvos sem subtipo explícito, suplementos e Homebrew).
 */
export function detectItemModContext(item: InventoryItem): ItemModContext {
  const catalog = findBaseCatalogMatch(item);
  const normName = normalizeText(item.name);
  const normDesc = normalizeText(item.description);
  const normSubtype = normalizeText(item.subtype);

  // Regra oficial (Livro Básico): Soqueira é item operacional que recebe modificações de arma corpo a corpo
  if (
    item.id === "soqueira" ||
    normName === "soqueira" ||
    normDesc.includes("modificacoes de arma corpo a corpo")
  ) {
    return {
      target: "arma_corpo_a_corpo",
      label: "Arma Corpo a Corpo",
      isOneHandedMelee: true,
    };
  }

  const cat = normalizeItemCategoryType(item);

  if (cat === "arma") {
    const grip = item.weaponGrip ?? catalog?.weaponGrip ?? "";
    const normGrip = normalizeText(grip);
    const explicitSubtype = item.weaponSubtype ?? catalog?.weaponSubtype;
    const damageType = normalizeText(item.damageType ?? catalog?.damageType);
    const range = normalizeText(item.weaponRange ?? catalog?.weaponRange);
    const combinedText = `${normName} ${normGrip} ${normDesc} ${normSubtype}`;

    let target: "arma_corpo_a_corpo" | "arma_disparo" | "arma_fogo";

    if (explicitSubtype === "Fogo") {
      target = "arma_fogo";
    } else if (explicitSubtype === "Disparo") {
      target = "arma_disparo";
    } else if (
      explicitSubtype === "Corpo a corpo" ||
      explicitSubtype === "Arremesso"
    ) {
      target = "arma_corpo_a_corpo";
    } else {
      // Inferência segura para fichas antigas / armas sem weaponSubtype
      const isRangedRange =
        Boolean(range) && !range.includes("corpo a corpo");
      if (
        FIREARM_AMMO_RE.test(combinedText) ||
        FIREARM_NAME_RE.test(normName) ||
        ((damageType.includes("balistico") || damageType === "fogo") &&
          isRangedRange &&
          !DISPARO_RE.test(normName))
      ) {
        target = "arma_fogo";
      } else if (DISPARO_RE.test(combinedText)) {
        target = "arma_disparo";
      } else {
        target = "arma_corpo_a_corpo";
      }
    }

    const isNativelyAutomatic =
      Boolean(item.isAutomatic) ||
      Boolean(catalog?.isAutomatic) ||
      /\bautomatica\b/.test(normGrip) ||
      /\bautomatica\b/.test(normDesc) ||
      /\b(submetralhadora|fuzil de assalto|metralhadora)\b/.test(normName);

    const hasFerrolho = hasModByIdOrName(
      item.modifications,
      ["ferrolho_automatico"],
      ["ferrolho automatico"]
    );

    const isAutomatic = target === "arma_fogo" && (isNativelyAutomatic || hasFerrolho);
    const isOneHandedMelee =
      target === "arma_corpo_a_corpo" && !normGrip.includes("duas maos");
    const isRifleOrShotgun =
      target === "arma_fogo" &&
      /\b(fuzil de assalto|espingarda|escopeta)\b/.test(normName);

    const label =
      target === "arma_fogo"
        ? "Arma de Fogo"
        : target === "arma_disparo"
        ? "Arma de Disparo"
        : "Arma Corpo a Corpo";

    return {
      target,
      label,
      isAutomatic,
      isNativelyAutomatic: target === "arma_fogo" ? isNativelyAutomatic : false,
      isOneHandedMelee,
      isRifleOrShotgun,
    };
  }

  if (cat === "protecao") {
    const protClass = item.protectionClass ?? catalog?.protectionClass;
    let protectionSubtype: ProtectionSubtype;

    if (
      protClass === "Escudo" ||
      item.isShield ||
      catalog?.isShield ||
      item.type === "Escudo" ||
      normName.includes("escudo")
    ) {
      protectionSubtype = "escudo";
    } else if (
      protClass === "Pesada" ||
      item.id === "protecao_pesada" ||
      /\b(protecao pesada|cota de malha|armadura medieval)\b/.test(
        `${normName} ${normDesc}`
      ) ||
      (normName.includes("pesada") && !normName.includes("leve"))
    ) {
      protectionSubtype = "protecao_pesada";
    } else {
      protectionSubtype = "protecao_leve";
    }

    const isUltraLightOrSmallShield =
      item.id === "gdc_prot_ultra_leve" ||
      item.id === "gdc_escudo_pequeno" ||
      /\b(ultra leve|escudo pequeno)\b/.test(normName);

    const label =
      protectionSubtype === "escudo"
        ? "Escudo"
        : protectionSubtype === "protecao_pesada"
        ? "Proteção Pesada"
        : "Proteção Leve";

    return {
      target: "protecao",
      label,
      protectionSubtype,
      isUltraLightOrSmallShield,
    };
  }

  if (cat === "municao") {
    const ammoText = `${normalizeText(item.id)} ${normName} ${normSubtype}`;
    let ammoSubtype: AmmoSubtype = "outro";
    let label = "Munição";

    if (ammoText.includes("balas_curtas") || /\bbalas?\s*curtas?\b/.test(ammoText)) {
      ammoSubtype = "balas_curtas";
      label = "Munição (Balas Curtas)";
    } else if (
      ammoText.includes("balas_longas") ||
      /\bbalas?\s*longas?\b/.test(ammoText)
    ) {
      ammoSubtype = "balas_longas";
      label = "Munição (Balas Longas)";
    } else if (ammoText.includes("cartucho")) {
      ammoSubtype = "cartuchos";
      label = "Munição (Cartuchos)";
    } else if (/\b(flechas?|virotes?|dardos?)\b/.test(ammoText)) {
      ammoSubtype = "flechas";
      label = "Munição (Flechas)";
    } else if (ammoText.includes("combustivel")) {
      ammoSubtype = "combustivel";
      label = "Munição (Combustível)";
    } else if (/\b(foguetes?|granadas?)\b/.test(ammoText)) {
      ammoSubtype = "foguete";
      label = "Munição (Foguete)";
    }

    return {
      target: "municao",
      label,
      ammoSubtype,
    };
  }

  if (cat === "acessorio") {
    return {
      target: "acessorio",
      label: "Acessório",
    };
  }

  if (cat === "explosivo") {
    return {
      target: "explosivo",
      label: "Explosivo / Granada",
    };
  }

  if (cat === "medicamento") {
    return {
      target: "medicamento",
      label: "Medicamento",
    };
  }

  if (cat === "paranormal") {
    const isAuraCamera =
      item.id === "camera_aura" || normName.includes("camera de aura");
    return {
      target: "item_paranormal",
      label: isAuraCamera ? "Câmera de Aura Paranormal" : "Item Paranormal",
      isAuraCamera,
    };
  }

  return {
    target: null,
    label: cat === "amaldicoado" ? "Item Amaldiçoado" : "Item Operacional",
  };
}

/**
 * Resolve os alvos (`ModificationTarget[]`) de uma definição de modificação,
 * usando `aplicaEm` tipado ou inferindo de `appliesTo` para modificações Homebrew/legadas.
 */
export function getModificationTargets(
  mod: ModificationDefinition
): ModificationTarget[] {
  if (mod.aplicaEm && mod.aplicaEm.length > 0) {
    return mod.aplicaEm;
  }
  const s = normalizeText(mod.appliesTo);
  if (s.includes("arma de fogo") || s.includes("arma automatica") || s === "arma_fogo") {
    return ["arma_fogo"];
  }
  if (s.includes("corpo a corpo") && s.includes("disparo")) {
    return ["arma_corpo_a_corpo", "arma_disparo"];
  }
  if (s.includes("corpo a corpo") || s === "arma_cac") {
    return ["arma_corpo_a_corpo"];
  }
  if (s.includes("disparo")) {
    return ["arma_disparo"];
  }
  if (s.includes("arma")) {
    return ["arma_corpo_a_corpo", "arma_disparo", "arma_fogo"];
  }
  if (s.includes("muni")) {
    return ["municao"];
  }
  if (s.includes("prote") || s.includes("escudo")) {
    return ["protecao"];
  }
  if (s.includes("acess")) {
    return ["acessorio"];
  }
  if (s.includes("explos") || s.includes("granada")) {
    return ["explosivo"];
  }
  if (s.includes("medic")) {
    return ["medicamento"];
  }
  if (s.includes("paranormal")) {
    return ["item_paranormal"];
  }
  return [];
}

/**
 * Resolve os alvos (`ModificationTarget[]`) de uma definição de maldição.
 */
export function getCurseTargets(curse: CurseDefinition): ModificationTarget[] {
  if (curse.aplicaEm && curse.aplicaEm.length > 0) {
    return curse.aplicaEm;
  }
  const s = normalizeText(curse.appliesTo);
  if (s.includes("corpo a corpo")) {
    return ["arma_corpo_a_corpo"];
  }
  if (s.includes("arma de fogo")) {
    return ["arma_fogo"];
  }
  if (s.includes("arma")) {
    return ["arma_corpo_a_corpo", "arma_disparo", "arma_fogo"];
  }
  if (s.includes("prote") || s.includes("escudo")) {
    return ["protecao"];
  }
  if (s.includes("acess")) {
    return ["acessorio"];
  }
  if (s.includes("medic")) {
    return ["medicamento"];
  }
  return [];
}

function isModVisibleForSubtype(
  mod: ModificationDefinition,
  ctx: ItemModContext
): boolean {
  const id = normalizeText(mod.id);

  // Restrições de subtipo rígidas (oculta completamente em subtipos incompatíveis)
  if (ctx.target === "municao") {
    const ammo = ctx.ammoSubtype ?? "outro";
    if (id === "dum_dum" || id === "explosiva") {
      return ammo === "balas_curtas" || ammo === "balas_longas";
    }
    if (id === "gdc_mod_incendiaria") {
      return ammo === "balas_longas" || ammo === "cartuchos";
    }
    if (id === "gdc_mod_pontiaguda") {
      return ammo === "balas_longas";
    }
    if (id === "mol_mod_municao_marcada") {
      return ammo !== "combustivel" && ammo !== "foguete";
    }
  }

  if (ctx.target === "protecao") {
    const prot = ctx.protectionSubtype ?? "protecao_leve";
    if (id === "antibombas" || id === "blindada" || id === "gdc_mod_chumbada") {
      return prot === "protecao_pesada";
    }
    if (id === "discreta_prot") {
      return prot === "protecao_leve";
    }
    if (id === "gdc_mod_alca_especial") {
      return prot === "escudo";
    }
    if (id === "gdc_mod_estruturada") {
      return prot !== "escudo";
    }
    if (id === "gdc_mod_espinhosa") {
      return !ctx.isUltraLightOrSmallShield;
    }
  }

  if (ctx.target === "item_paranormal") {
    if (id === "lente_de_revelacao") {
      return Boolean(ctx.isAuraCamera);
    }
  }

  return true;
}

/**
 * Retorna APENAS as modificações compatíveis com o tipo e subtipo exato do item,
 * já avaliando restrições internas (ex.: Compensador em arma não automática,
 * Reforçada vs. Discreta, Aprimorado 2ª aplicação com Função Adicional).
 */
export function getCompatibleModifications(
  item: InventoryItem,
  allModifications: readonly ModificationDefinition[]
): EvaluatedModification[] {
  const ctx = detectItemModContext(item);
  if (!ctx.target) return [];

  const applied = item.modifications ?? [];
  const seenIds = new Set<string>();
  const results: EvaluatedModification[] = [];

  const hasFuncaoAdicional = hasModByIdOrName(
    applied,
    ["funcao_adicional"],
    ["funcao adicional"]
  );
  const hasReforcada = hasModByIdOrName(applied, ["reforcada"], ["reforcada"]);
  const hasDiscretaProt = hasModByIdOrName(
    applied,
    ["discreta_prot"],
    ["discreta", "discreta (protecao)"]
  );
  const hasIsolante = hasModByIdOrName(
    applied,
    ["mol_mod_isolante"],
    ["isolante"]
  );
  const hasMunicaoMarcada = hasModByIdOrName(
    applied,
    ["mol_mod_municao_marcada"],
    ["municao marcada"]
  );

  for (const mod of allModifications) {
    if (seenIds.has(mod.id)) continue;
    const targets = getModificationTargets(mod);
    if (!targets.includes(ctx.target)) continue;
    if (!isModVisibleForSubtype(mod, ctx)) continue;

    seenIds.add(mod.id);

    const id = normalizeText(mod.id);
    const appliedCount = countAppliedMod(applied, mod.id, mod.name);
    const maxApplications =
      id === "aprimorado" && hasFuncaoAdicional ? 2 : 1;

    let canApply = appliedCount < maxApplications;
    let blockedReason: string | undefined;

    // Restrições dentro do mesmo tipo
    if (id === "compensador" && !ctx.isAutomatic) {
      canApply = false;
      blockedReason = "Requer arma automática ou Ferrolho Automático";
    } else if (id === "ferrolho_automatico" && ctx.isNativelyAutomatic) {
      canApply = false;
      blockedReason = "Arma já é automática";
    } else if (id === "mol_mod_lancador_granadas" && !ctx.isRifleOrShotgun) {
      canApply = false;
      blockedReason = "Apenas Fuzis de Assalto ou Espingardas";
    } else if (
      (id.includes("acoplavel") || normalizeText(mod.name) === "acoplavel") &&
      !ctx.isOneHandedMelee
    ) {
      canApply = false;
      blockedReason = "Apenas armas corpo a corpo de uma mão";
    } else if (id === "reforcada" && hasDiscretaProt) {
      canApply = false;
      blockedReason = "Incompatível com Discreta";
    } else if (id === "discreta_prot" && hasReforcada) {
      canApply = false;
      blockedReason = "Incompatível com Reforçada";
    } else if (id === "discreta_prot" && hasIsolante) {
      canApply = false;
      blockedReason = "Incompatível com Isolante";
    } else if (id === "mol_mod_isolante" && hasDiscretaProt) {
      canApply = false;
      blockedReason = "Incompatível com Discreta";
    } else if (id === "mol_mod_municao_marcada" && applied.length > 0 && appliedCount === 0) {
      canApply = false;
      blockedReason = "Não acumula com outras modificações";
    } else if (
      ctx.target === "municao" &&
      id !== "mol_mod_municao_marcada" &&
      hasMunicaoMarcada &&
      appliedCount === 0
    ) {
      canApply = false;
      blockedReason = "Incompatível com Munição Marcada";
    } else if (id === "aprimorado" && appliedCount === 1 && !hasFuncaoAdicional) {
      canApply = false;
      blockedReason = "2ª aplicação requer Função Adicional";
    }

    results.push({
      mod,
      appliedCount,
      canApply,
      blockedReason,
      maxApplications,
    });
  }

  return results;
}

/**
 * Retorna modificações já salvas no item (ex.: fichas legadas) que não estão na lista
 * compatível atual, para que o jogador possa removê-las sem quebrar a interface.
 */
export function getLegacyIncompatibleModifications(
  item: InventoryItem,
  allModifications: readonly ModificationDefinition[]
): AppliedModification[] {
  const applied = item.modifications ?? [];
  if (applied.length === 0) return [];
  const compatible = getCompatibleModifications(item, allModifications);
  const compatibleIds = new Set(compatible.map((e) => normalizeText(e.mod.id)));

  return applied.filter((m) => {
    const baseId = normalizeText(m.id).split("__")[0];
    if (compatibleIds.has(baseId)) return false;
    // Mantém custom mods do mestre (prefixo cmod) fora da lista de "incompatíveis"
    if (baseId.startsWith("cmod")) return false;
    return true;
  });
}

/**
 * Cria o registro `AppliedModification` pronto para adicionar ao item
 * (suportando a 2ª aplicação de Aprimorado quando Função Adicional está ativa).
 */
export function buildAppliedModificationEntry(
  mod: ModificationDefinition,
  existingMods: readonly AppliedModification[] | undefined
): AppliedModification {
  const count = countAppliedMod(existingMods, mod.id, mod.name);
  if (count === 0) {
    return {
      id: mod.id,
      name: mod.name,
      description: mod.description,
      categoryIncrease: mod.categoryIncrease,
    };
  }
  return {
    id: `${mod.id}__${count + 1}`,
    name: `${mod.name} (${count + 1}ª Função)`,
    description: mod.description,
    categoryIncrease: mod.categoryIncrease,
  };
}

/**
 * Remove uma instância aplicada de uma modificação (removendo primeiro a última
 * instância caso exista mais de uma, como Aprimorado 2ª Função).
 */
export function removeOneModificationInstance(
  existingMods: readonly AppliedModification[] | undefined,
  modId: string
): AppliedModification[] {
  const list = existingMods ?? [];
  const normId = normalizeText(modId);
  for (let i = list.length - 1; i >= 0; i--) {
    const mId = normalizeText(list[i].id);
    if (mId === normId || mId.startsWith(`${normId}__`)) {
      return [...list.slice(0, i), ...list.slice(i + 1)];
    }
  }
  return [...list];
}

/**
 * Retorna APENAS as maldições compatíveis com o tipo/subtipo do item,
 * já avaliando conflitos de elementos opressores (Sangue ↔ Morte, Conhecimento ↔ Energia).
 */
export function getCompatibleCurses(
  item: InventoryItem,
  allCurses: readonly CurseDefinition[]
): EvaluatedCurse[] {
  const ctx = detectItemModContext(item);
  if (!ctx.target) return [];

  const applied = item.curses ?? [];
  const seenIds = new Set<string>();
  const results: EvaluatedCurse[] = [];

  for (const curse of allCurses) {
    if (seenIds.has(curse.id)) continue;
    const targets = getCurseTargets(curse);
    if (!targets.includes(ctx.target)) continue;

    seenIds.add(curse.id);
    const isApplied = applied.some((c) => c.id === curse.id);
    let canApply = !isApplied;
    let blockedReason: string | undefined;

    if (!isApplied) {
      const elemCheck = canAddCurseToItem(applied, curse.element);
      if (!elemCheck.allowed) {
        canApply = false;
        blockedReason = `Opressor a ${elemCheck.conflictingElement}`;
      }
    }

    results.push({
      curse,
      applied: isApplied,
      canApply,
      blockedReason,
    });
  }

  return results;
}

/**
 * Retorna maldições já salvas no item (fichas legadas) que não são compatíveis
 * com o tipo do item, permitindo remoção segura.
 */
export function getLegacyIncompatibleCurses(
  item: InventoryItem,
  allCurses: readonly CurseDefinition[]
): AppliedCurse[] {
  const applied = item.curses ?? [];
  if (applied.length === 0) return [];
  const compatible = getCompatibleCurses(item, allCurses);
  const compatibleIds = new Set(compatible.map((e) => e.curse.id));
  return applied.filter((c) => !compatibleIds.has(c.id) && !c.id.startsWith("ccurse"));
}

/**
 * Agrupa modificações por categoria para exibição organizada no Compêndio.
 */
export function groupModificationsByCategory(
  mods: readonly ModificationDefinition[]
): ModificationGroup[] {
  const buckets: Record<string, ModificationGroup> = {
    armas_cac_disparo: {
      key: "armas_cac_disparo",
      label: "Armas Corpo a Corpo e de Disparo",
      description: "Lâminas, armas de impacto, arcos, bestas e arremesso.",
      mods: [],
    },
    armas_fogo: {
      key: "armas_fogo",
      label: "Armas de Fogo",
      description: "Pistolas, revólveres, submetralhadoras, espingardas, fuzis e armas pesadas.",
      mods: [],
    },
    armas_todas: {
      key: "armas_todas",
      label: "Todas as Armas",
      description: "Compatíveis com armas corpo a corpo, de disparo e de fogo.",
      mods: [],
    },
    municoes: {
      key: "municoes",
      label: "Munições",
      description: "Balas curtas, balas longas e munições especiais.",
      mods: [],
    },
    protecoes: {
      key: "protecoes",
      label: "Proteções",
      description: "Proteções leves, proteções pesadas e escudos.",
      mods: [],
    },
    acessorios: {
      key: "acessorios",
      label: "Acessórios",
      description: "Utensílios, vestimentas e kits de perícia.",
      mods: [],
    },
    explosivos: {
      key: "explosivos",
      label: "Explosivos & Granadas",
      description: "Granadas táticas e minas antipessoal.",
      mods: [],
    },
    outros: {
      key: "outros",
      label: "Medicamentos & Itens Paranormais",
      description: "Modificações especiais de suplementos.",
      mods: [],
    },
  };

  for (const mod of mods) {
    const targets = getModificationTargets(mod);
    const hasMeleeOrRanged =
      targets.includes("arma_corpo_a_corpo") || targets.includes("arma_disparo");
    const hasFirearm = targets.includes("arma_fogo");

    if (hasMeleeOrRanged && hasFirearm) {
      buckets.armas_todas.mods.push(mod);
    } else if (hasMeleeOrRanged) {
      buckets.armas_cac_disparo.mods.push(mod);
    } else if (hasFirearm) {
      buckets.armas_fogo.mods.push(mod);
    } else if (targets.includes("municao")) {
      buckets.municoes.mods.push(mod);
    } else if (targets.includes("protecao")) {
      buckets.protecoes.mods.push(mod);
    } else if (targets.includes("acessorio")) {
      buckets.acessorios.mods.push(mod);
    } else if (targets.includes("explosivo")) {
      buckets.explosivos.mods.push(mod);
    } else {
      buckets.outros.mods.push(mod);
    }
  }

  return Object.values(buckets).filter((g) => g.mods.length > 0);
}
