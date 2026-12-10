import type { TrainingDegree } from "@/types/ordem";

export type SkillSortMode = "treinamento" | "alfabetica";

export type SortableSkillTraining = TrainingDegree | number | string | undefined;

export interface SortableSkillItem {
  nome: string;
  especializacao?: string;
  treinamento: SortableSkillTraining;
}

/**
 * Converte o grau de treinamento da perícia em uma prioridade numérica:
 * Expert (3) > Veterano (2) > Treinado (1) > Destreinado (0).
 * Aceita valores oficiais (+15/+10/+5/0), graus ordinais (3/2/1/0) e rótulos textuais.
 */
export function getSkillTrainingRank(treinamento: SortableSkillTraining): number {
  if (typeof treinamento === "number") {
    if (treinamento >= 15 || treinamento === 3) return 3;
    if (treinamento >= 10 || treinamento === 2) return 2;
    if (treinamento >= 5 || treinamento === 1) return 1;
    return 0;
  }

  if (typeof treinamento === "string") {
    const normalized = treinamento.trim().toLowerCase();
    if (normalized === "expert" || normalized === "15" || normalized === "+15" || normalized === "3") {
      return 3;
    }
    if (normalized === "veterano" || normalized === "10" || normalized === "+10" || normalized === "2") {
      return 2;
    }
    if (normalized === "treinado" || normalized === "5" || normalized === "+5" || normalized === "1") {
      return 1;
    }
    return 0;
  }

  return 0;
}

function compareSkillNamesPtBr(
  a: Pick<SortableSkillItem, "nome" | "especializacao">,
  b: Pick<SortableSkillItem, "nome" | "especializacao">
): number {
  const byName = a.nome.localeCompare(b.nome, "pt-BR", { sensitivity: "base" });
  if (byName !== 0) return byName;

  const specA = a.especializacao ?? "";
  const specB = b.especializacao ?? "";
  return specA.localeCompare(specB, "pt-BR", { sensitivity: "base" });
}

/**
 * Retorna uma nova lista de perícias ordenada puramente em ordem alfabética (pt-BR),
 * sem mutar o array original.
 */
export function sortSkillsAlphabetically<
  T extends Pick<SortableSkillItem, "nome" | "especializacao">,
>(skills: readonly T[]): T[] {
  return [...skills].sort(compareSkillNamesPtBr);
}

/**
 * Retorna uma nova lista de perícias ordenada primeiro por grau de treinamento
 * (Expert → Veterano → Treinado → Destreinado) e, dentro de cada grau,
 * em ordem alfabética (pt-BR). Não muta o array original.
 */
export function sortSkillsByTraining<T extends SortableSkillItem>(
  skills: readonly T[]
): T[] {
  return [...skills].sort((a, b) => {
    const rankDiff =
      getSkillTrainingRank(b.treinamento) - getSkillTrainingRank(a.treinamento);
    if (rankDiff !== 0) return rankDiff;
    return compareSkillNamesPtBr(a, b);
  });
}
