import type { Threat } from "@/types/ordem";
import { getCreatureImage, getCreatureVariants } from "@/lib/asset-map";
import { getCreatureAppearance } from "@/data/creature-appearances";

export interface BestiaryFormEntry {
  threat: Threat;
  shortLabel: string;
}

export interface BestiaryGroup {
  id: string;
  displayName: string;
  baseThreat: Threat;
  forms: BestiaryFormEntry[];
}

export interface GroupTokenItem {
  id: string;
  label: string;
  src: string;
  formThreatId: string;
  formLabel: string;
  formVd: number;
  isDifferentForm: boolean;
}

function normalizeGroupKey(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

/**
 * Mapeamento explícito de variantes diretas para a ficha base da mesma criatura.
 * IMPORTANTE: Monstros independentes (ex.: Titã de Sangue) NUNCA entram aqui.
 */
const EXPLICIT_PARENT_MAP: Record<
  string,
  { parentId: string; shortLabel: string; groupTitle?: string }
> = {
  mol_zumbi_prisioneiro: {
    parentId: "lb_zumbi_de_sangue",
    shortLabel: "Prisioneiro",
  },
  lb_zumbi_de_sangue_bestial: {
    parentId: "lb_zumbi_de_sangue",
    shortLabel: "Bestial",
  },
  mol_var_bestial_controlador: {
    parentId: "lb_zumbi_de_sangue",
    shortLabel: "Bestial — Controlador",
  },
  mol_var_bestial_traicoeiro: {
    parentId: "lb_zumbi_de_sangue",
    shortLabel: "Bestial — Traiçoeiro",
  },
  mol_remanescente_energizado: {
    parentId: "mol_remanescente",
    shortLabel: "Energizado",
  },
  as1_tarrafa: {
    parentId: "tarrafa",
    shortLabel: "Arquivos Secretos",
  },
  as4_simulacro: {
    parentId: "simulacro_exe",
    shortLabel: "Variantes (Troyan / Krypto / Vvorm / Botnetz)",
  },
  as5_doppelganger_combatente: {
    parentId: "as5_doppelganger_civil",
    shortLabel: "Combatente",
    groupTitle: "Doppelganger (Alheio)",
  },
  as5_doppelganger_ocultista: {
    parentId: "as5_doppelganger_civil",
    shortLabel: "Líder / Ocultista",
    groupTitle: "Doppelganger (Alheio)",
  },
  as4_produtor: {
    parentId: "as4_assistente_producao",
    shortLabel: "Produtor",
    groupTitle: "Produção do Anfitrião",
  },
  as4_diretor: {
    parentId: "as4_assistente_producao",
    shortLabel: "Diretor",
    groupTitle: "Produção do Anfitrião",
  },
  as1_investido_transtornado: {
    parentId: "as1_assecla_transtornado",
    shortLabel: "Investido",
    groupTitle: "Transtornado",
  },
};

const PARENT_FIRST_FORM_LABELS: Record<
  string,
  { shortLabel: string; groupTitle?: string }
> = {
  as5_doppelganger_civil: {
    shortLabel: "Civil",
    groupTitle: "Doppelganger (Alheio)",
  },
  as4_assistente_producao: {
    shortLabel: "Assistente",
    groupTitle: "Produção do Anfitrião",
  },
  as1_assecla_transtornado: {
    shortLabel: "Assecla",
    groupTitle: "Transtornado",
  },
};

function splitDashVariant(name: string): { base: string; variant: string } | null {
  const parts = name.split(/\s+[—–]\s+/);
  if (parts.length < 2) return null;
  const base = parts[0].trim();
  const variant = parts.slice(1).join(" — ").trim();
  if (!base || !variant) return null;
  return { base, variant };
}

/**
 * Agrupa criaturas base e todas as suas variações/fichas em 1 único card por criatura.
 */
export function groupBestiaryThreats(threats: Threat[]): BestiaryGroup[] {
  const byId = new Map<string, Threat>();
  const baseByNameKey = new Map<string, Threat>();

  for (const t of threats) {
    byId.set(t.id, t);
    const dash = splitDashVariant(t.name);
    if (!dash && !EXPLICIT_PARENT_MAP[t.id]) {
      const key = normalizeGroupKey(t.name.replace(/\([^)]*\)/g, "").trim());
      if (!baseByNameKey.has(key)) {
        baseByNameKey.set(key, t);
      }
    }
  }

  const groupMap = new Map<string, BestiaryGroup>();
  const orphanDashGroups = new Map<string, BestiaryGroup>();
  const orderedGroups: BestiaryGroup[] = [];

  const ensureGroup = (baseThreat: Threat, customTitle?: string, firstLabel?: string): BestiaryGroup => {
    const existing = groupMap.get(baseThreat.id);
    if (existing) {
      if (customTitle && existing.displayName === baseThreat.name) {
        existing.displayName = customTitle;
      }
      return existing;
    }
    const preset = PARENT_FIRST_FORM_LABELS[baseThreat.id];
    const group: BestiaryGroup = {
      id: baseThreat.id,
      displayName: customTitle ?? preset?.groupTitle ?? baseThreat.name,
      baseThreat,
      forms: [
        {
          threat: baseThreat,
          shortLabel: firstLabel ?? preset?.shortLabel ?? "Padrão",
        },
      ],
    };
    groupMap.set(baseThreat.id, group);
    orderedGroups.push(group);
    return group;
  };

  // 1. Primeiro registra todas as criaturas base (não-variantes) preservando a ordem natural
  for (const t of threats) {
    const explicit = EXPLICIT_PARENT_MAP[t.id];
    if (explicit && byId.has(explicit.parentId)) continue;
    const dash = splitDashVariant(t.name);
    if (dash) continue;
    ensureGroup(t);
  }

  // 2. Anexa todas as variações explícitas e variações "Nome — Variante"
  for (const t of threats) {
    const explicit = EXPLICIT_PARENT_MAP[t.id];
    if (explicit && byId.has(explicit.parentId)) {
      const parent = byId.get(explicit.parentId)!;
      const group = ensureGroup(parent, explicit.groupTitle);
      if (!group.forms.some((f) => f.threat.id === t.id)) {
        group.forms.push({ threat: t, shortLabel: explicit.shortLabel });
      }
      continue;
    }

    const dash = splitDashVariant(t.name);
    if (!dash) continue;

    const baseKey = normalizeGroupKey(dash.base);
    // Caso especial: variantes de Zumbi de Sangue Bestial vão para Zumbi de Sangue se existir
    const matchedBase =
      baseByNameKey.get(baseKey) ??
      (baseKey === "zumbi_de_sangue_bestial" ? byId.get("lb_zumbi_de_sangue") : undefined);

    if (matchedBase) {
      const group = ensureGroup(matchedBase);
      if (!group.forms.some((f) => f.threat.id === t.id)) {
        group.forms.push({ threat: t, shortLabel: dash.variant });
      }
      continue;
    }

    // Sem criatura base explícita no catálogo (ex.: Lembrado — Aterrorizado/Vagante/Feiticeiro):
    // agrupa todos os irmãos que compartilham o mesmo nome base em 1 card.
    const existingOrphan = orphanDashGroups.get(baseKey);
    if (existingOrphan) {
      if (!existingOrphan.forms.some((f) => f.threat.id === t.id)) {
        existingOrphan.forms.push({ threat: t, shortLabel: dash.variant });
      }
    } else {
      const group = ensureGroup(t, dash.base, dash.variant);
      orphanDashGroups.set(baseKey, group);
    }
  }

  // 3. Ordena as formas secundárias por VD crescente mantendo a forma base em forms[0]
  for (const group of orderedGroups) {
    if (group.forms.length > 2) {
      const [first, ...rest] = group.forms;
      rest.sort((a, b) => a.threat.vd - b.threat.vd);
      group.forms = [first, ...rest];
    }
  }

  return orderedGroups;
}

/**
 * Busca inteligente: encontra o card base mesmo pesquisando por uma variação interna
 * (ex.: "Bestial", "Prisioneiro", "Asquerosa", "Pelágica") e retorna o ID da forma correspondente.
 */
export function matchesBestiaryGroupSearch(
  group: BestiaryGroup,
  rawQuery: string
): { matched: boolean; matchedFormId?: string } {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return { matched: true };

  // Verifica primeiro se bate especificamente em uma sub-forma (para abrir já nela)
  for (let i = 1; i < group.forms.length; i++) {
    const form = group.forms[i];
    const hay = `${form.threat.name} ${form.shortLabel} ${getCreatureAppearance(form.threat)} ${form.threat.vd}`.toLowerCase();
    if (hay.includes(q)) {
      const baseOnlyHay = `${group.displayName} ${group.baseThreat.name}`.toLowerCase();
      return {
        matched: true,
        matchedFormId: baseOnlyHay.includes(q) ? undefined : form.threat.id,
      };
    }
  }

  // Verifica na criatura base
  const baseHay = `${group.displayName} ${group.baseThreat.name} ${getCreatureAppearance(group.baseThreat)} ${group.baseThreat.description} ${group.baseThreat.vd}`.toLowerCase();
  if (baseHay.includes(q)) {
    return { matched: true };
  }

  return { matched: false };
}

/**
 * Mapeamento de arquivos específicos de token para o ID da forma correspondente (sincronia bidirecional).
 */
const TOKEN_SRC_TO_FORM_ID: Record<string, string> = {
  "/creatures/sangue/bestial-em-desconjuracao.png": "lb_zumbi_de_sangue_bestial",
  "/creatures/sangue/miniatura-bestial-em-desconjura3fo.png": "lb_zumbi_de_sangue_bestial",
  "/creatures/sangue/miniatura-rana-transforma-em-bestial-em-calamidade.png": "lb_zumbi_de_sangue_bestial",
  "/creatures/sangue/miniatura-zumbi-armadurado-varia3fo-2-em-calamidade.png": "mol_zumbi_prisioneiro",
  "/creatures/sangue/miniatura-zumbi-de-sangue-com-espinhos.png": "mol_var_zumbi_espinhento",
  "/creatures/sangue/miniatura-zumbi-de-sangue-espinhento-morto-em-calamidade.png": "mol_var_zumbi_espinhento",
  "/creatures/sangue/miniatura-zumbi-de-sangue-dentado-em-calamidade.png": "mol_var_zumbi_corrompido",
  "/creatures/sangue/miniatura-zumbi-dentado-morto-em-calamidade.png": "mol_var_zumbi_corrompido",
  "/creatures/sangue/miniatura-zumbi-semi-transformado-2-em-calamidade.png": "mol_var_zumbi_transformado",
  "/creatures/sangue/miniatura-zumbi-semi-transformado-3-em-calamidade.png": "mol_var_zumbi_transformado",
};

/**
 * Constrói a galeria unificada de tokens de um BestiaryGroup, vinculando cada token
 * à sua forma/ficha correspondente para sincronia bidirecional no modal.
 */
export function buildGroupTokenGallery(group: BestiaryGroup): GroupTokenItem[] {
  const formById = new Map<string, BestiaryFormEntry>();
  for (const f of group.forms) {
    formById.set(f.threat.id, f);
  }

  const seenSrc = new Set<string>();
  const items: GroupTokenItem[] = [];

  const pushToken = (
    id: string,
    label: string,
    src: string,
    fallbackForm: BestiaryFormEntry
  ) => {
    if (seenSrc.has(src)) return;
    seenSrc.add(src);

    const mappedFormId = TOKEN_SRC_TO_FORM_ID[src];
    const resolvedForm =
      (mappedFormId ? formById.get(mappedFormId) : undefined) ?? fallbackForm;
    const isDifferentForm = resolvedForm.threat.id !== group.baseThreat.id;

    items.push({
      id: `${resolvedForm.threat.id}-${id}`,
      label,
      src,
      formThreatId: resolvedForm.threat.id,
      formLabel: resolvedForm.shortLabel,
      formVd: resolvedForm.threat.vd,
      isDifferentForm,
    });
  };

  // 1. Primeiro garante a arte principal de cada forma do grupo (em destaque no início)
  for (const form of group.forms) {
    const primarySrc = getCreatureImage(form.threat);
    if (!primarySrc) continue;
    const isBase = form.threat.id === group.baseThreat.id;
    const formVariants = getCreatureVariants(form.threat);
    const primaryLabel = isBase
      ? formVariants[0]?.label ?? "Arte Oficial"
      : form.shortLabel;
    pushToken("primary", primaryLabel, primarySrc, form);
  }

  // 2. Depois adiciona todas as variações visuais extras de cada forma
  for (const form of group.forms) {
    const formVariants = getCreatureVariants(form.threat);
    for (const v of formVariants) {
      pushToken(v.id, v.label, v.src, form);
    }
  }

  return items;
}
