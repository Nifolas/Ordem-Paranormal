import { describe, expect, it } from "vitest";
import {
  getSkillTrainingRank,
  sortSkillsAlphabetically,
  sortSkillsByTraining,
} from "../skills";

describe("sortSkillsByTraining", () => {
  it("ordena Expert (+15) → Veterano (+10) → Treinado (+5) → Destreinado (0) com desempate alfabético pt-BR e perícias customizadas", () => {
    const input = [
      { id: "vontade", nome: "Vontade", treinamento: 0 as const },
      { id: "ocultismo", nome: "Ocultismo", treinamento: 15 as const },
      { id: "custom-alquimia", nome: "Alquimia Arcana", treinamento: 5 as const, isCustom: true },
      { id: "acrobacia", nome: "Acrobacia", treinamento: 0 as const },
      { id: "investigacao", nome: "Investigação", treinamento: 10 as const },
      { id: "ciencias", nome: "Ciências", treinamento: 5 as const },
      { id: "atletismo", nome: "Atletismo", treinamento: 15 as const },
      { id: "custom-etica", nome: "Ética Forense", treinamento: 0 as const, isCustom: true },
      { id: "conducao", nome: "Condução", treinamento: 5 as const },
      { id: "custom-artes", nome: "Artes Marciais", treinamento: 10 as const, isCustom: true },
      { id: "agilidade-custom", nome: "Ágil Custom", treinamento: 5 as const, isCustom: true },
      { id: "luta", nome: "Luta", treinamento: 5 as const },
    ];

    const snapshot = input.map((item) => item.id);
    const sorted = sortSkillsByTraining(input);

    // Ordem esperada:
    // Expert (+15): Atletismo, Ocultismo
    // Veterano (+10): Artes Marciais, Investigação
    // Treinado (+5): Ágil Custom, Alquimia Arcana, Ciências, Condução, Luta
    // Destreinado (0): Acrobacia, Ética Forense, Vontade
    expect(sorted.map((s) => s.nome)).toEqual([
      "Atletismo",
      "Ocultismo",
      "Artes Marciais",
      "Investigação",
      "Ágil Custom",
      "Alquimia Arcana",
      "Ciências",
      "Condução",
      "Luta",
      "Acrobacia",
      "Ética Forense",
      "Vontade",
    ]);

    // Garante que o array original não foi mutado
    expect(input.map((item) => item.id)).toEqual(snapshot);
  });

  it("aceita também graus ordinais (3/2/1/0) e rótulos textuais (Expert/Veterano/Treinado/Destreinado)", () => {
    expect(getSkillTrainingRank("Expert")).toBe(3);
    expect(getSkillTrainingRank("Veterano")).toBe(2);
    expect(getSkillTrainingRank("Treinado")).toBe(1);
    expect(getSkillTrainingRank("Destreinado")).toBe(0);
    expect(getSkillTrainingRank(3)).toBe(3);
    expect(getSkillTrainingRank(2)).toBe(2);
    expect(getSkillTrainingRank(1)).toBe(1);
    expect(getSkillTrainingRank(0)).toBe(0);

    const mixed = [
      { nome: "Sobrevivência", treinamento: "Destreinado" },
      { nome: "Furtividade", treinamento: "Treinado" },
      { nome: "Percepção", treinamento: "Expert" },
      { nome: "Pontaria", treinamento: "Veterano" },
    ];

    expect(sortSkillsByTraining(mixed).map((s) => s.nome)).toEqual([
      "Percepção",
      "Pontaria",
      "Furtividade",
      "Sobrevivência",
    ]);
  });

  it("sortSkillsAlphabetically ordena puramente em A-Z (pt-BR) sem mutar o original", () => {
    const input = [
      { nome: "Vontade", treinamento: 15 as const },
      { nome: "Ágil", treinamento: 0 as const },
      { nome: "Acrobacia", treinamento: 5 as const },
    ];

    const sorted = sortSkillsAlphabetically(input);
    expect(sorted.map((s) => s.nome)).toEqual(["Acrobacia", "Ágil", "Vontade"]);
    expect(input.map((s) => s.nome)).toEqual(["Vontade", "Ágil", "Acrobacia"]);
  });
});
