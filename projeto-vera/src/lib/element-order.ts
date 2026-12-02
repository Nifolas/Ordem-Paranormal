import type { BestiaryGroup } from "@/lib/bestiary-groups";

/**
 * Ordem canônica global de elementos paranormais no V.E.R.A.:
 * 1. Sangue -> 2. Morte -> 3. Conhecimento -> 4. Energia -> 5. Medo -> 6. Outros/Realidade
 */
export const CANONICAL_ELEMENTS = [
  "Sangue",
  "Morte",
  "Conhecimento",
  "Energia",
  "Medo",
] as const;

export const CANONICAL_BESTIARY_ELEMENTS = [
  "Sangue",
  "Morte",
  "Conhecimento",
  "Energia",
  "Medo",
  "Realidade",
] as const;

export type CanonicalElement = (typeof CANONICAL_ELEMENTS)[number];

const ELEMENT_RANK_MAP: Record<string, number> = {
  sangue: 0,
  morte: 1,
  conhecimento: 2,
  energia: 3,
  medo: 4,
};

export function normalizeElementKey(element?: string | null): string {
  if (!element) return "";
  return element
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function getElementOrderRank(element?: string | null): number {
  const key = normalizeElementKey(element);
  if (key in ELEMENT_RANK_MAP) {
    return ELEMENT_RANK_MAP[key];
  }
  return 5;
}

export function getCanonicalElementLabel(
  element?: string | null,
  otherLabel = "Realidade / Outros"
): string {
  const key = normalizeElementKey(element);
  if (key === "sangue") return "Sangue";
  if (key === "morte") return "Morte";
  if (key === "conhecimento") return "Conhecimento";
  if (key === "energia") return "Energia";
  if (key === "medo") return "Medo";
  return otherLabel;
}

export function comparePtBr(a: string, b: string): number {
  return a.localeCompare(b, "pt-BR", { sensitivity: "base" });
}

export function parseNumericVd(vd: number | string | null | undefined): number {
  if (typeof vd === "number") {
    return Number.isFinite(vd) ? vd : Number.POSITIVE_INFINITY;
  }
  if (typeof vd === "string") {
    const trimmed = vd.trim();
    if (!trimmed || trimmed === "?" || /vari/i.test(trimmed)) {
      return Number.POSITIVE_INFINITY;
    }
    const parsed = Number(trimmed.replace(/[^\d.-]/g, ""));
    return Number.isFinite(parsed) ? parsed : Number.POSITIVE_INFINITY;
  }
  return Number.POSITIVE_INFINITY;
}

/**
 * Bestiário (criaturas individuais):
 * Elemento canônico -> VD numérico crescente (? / Variável por último) -> Nome (pt-BR).
 */
export function sortThreatsCanonically<
  T extends { element?: string | null; vd: number | string; name: string },
>(threats: readonly T[]): T[] {
  return [...threats].sort((a, b) => {
    const elemDiff =
      getElementOrderRank(a.element) - getElementOrderRank(b.element);
    if (elemDiff !== 0) return elemDiff;

    const vdDiff = parseNumericVd(a.vd) - parseNumericVd(b.vd);
    if (vdDiff !== 0) return vdDiff;

    return comparePtBr(a.name, b.name);
  });
}

/**
 * Bestiário agrupado (BestiaryGroup):
 * Elemento canônico do baseThreat -> VD numérico crescente -> displayName (pt-BR).
 */
export function sortBestiaryGroupsCanonically(
  groups: readonly BestiaryGroup[]
): BestiaryGroup[] {
  return [...groups].sort((a, b) => {
    const elemDiff =
      getElementOrderRank(a.baseThreat.element) -
      getElementOrderRank(b.baseThreat.element);
    if (elemDiff !== 0) return elemDiff;

    const vdDiff =
      parseNumericVd(a.baseThreat.vd) - parseNumericVd(b.baseThreat.vd);
    if (vdDiff !== 0) return vdDiff;

    return comparePtBr(a.displayName, b.displayName);
  });
}

/**
 * Rituais:
 * Elemento canônico -> Círculo crescente (1º..4º) -> Nome (pt-BR).
 */
export function sortRitualsCanonically<
  T extends { element?: string | null; circle: number; name: string },
>(rituals: readonly T[]): T[] {
  return [...rituals].sort((a, b) => {
    const elemDiff =
      getElementOrderRank(a.element) - getElementOrderRank(b.element);
    if (elemDiff !== 0) return elemDiff;

    const circleDiff = (a.circle ?? 99) - (b.circle ?? 99);
    if (circleDiff !== 0) return circleDiff;

    return comparePtBr(a.name, b.name);
  });
}

/**
 * Poderes Paranormais (ou listas com campo opcional `element`):
 * Elemento canônico (Sangue -> Morte -> Conhecimento -> Energia -> Medo -> Outros) -> Nome (pt-BR).
 */
export function sortPowersCanonically<
  T extends { element?: string | null; name: string },
>(powers: readonly T[]): T[] {
  return [...powers].sort((a, b) => {
    const elemDiff =
      getElementOrderRank(a.element) - getElementOrderRank(b.element);
    if (elemDiff !== 0) return elemDiff;

    return comparePtBr(a.name, b.name);
  });
}

/**
 * Maldições e Itens Amaldiçoados com elemento:
 * Elemento canônico -> Nome (pt-BR).
 */
export function sortByElementThenName<
  T extends { element?: string | null; name: string },
>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => {
    const elemDiff =
      getElementOrderRank(a.element) - getElementOrderRank(b.element);
    if (elemDiff !== 0) return elemDiff;

    return comparePtBr(a.name, b.name);
  });
}

/**
 * Agrupa uma lista já ordenada em blocos consecutivos por rótulo de elemento canônico,
 * preservando a ordem dos itens dentro de cada bloco.
 */
export function groupSortedByCanonicalElement<
  T extends { element?: string | null },
>(
  sortedItems: readonly T[],
  otherLabel = "Realidade / Outros"
): { label: string; elementKey: string; items: T[] }[] {
  const groups: { label: string; elementKey: string; items: T[] }[] = [];
  for (const item of sortedItems) {
    const label = getCanonicalElementLabel(item.element, otherLabel);
    const elementKey = normalizeElementKey(item.element) || "outros";
    const last = groups[groups.length - 1];
    if (last && last.label === label) {
      last.items.push(item);
    } else {
      groups.push({ label, elementKey, items: [item] });
    }
  }
  return groups;
}
