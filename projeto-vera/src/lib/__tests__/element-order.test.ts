import { describe, expect, it } from "vitest";
import {
  getElementOrderRank,
  parseNumericVd,
  sortByElementThenName,
  sortPowersCanonically,
  sortRitualsCanonically,
  sortThreatsCanonically,
} from "@/lib/element-order";

describe("element-order canonical sorting", () => {
  it("ranks elements in strict canonical order regardless of case or accents", () => {
    expect(getElementOrderRank("Sangue")).toBe(0);
    expect(getElementOrderRank("sangue")).toBe(0);
    expect(getElementOrderRank("MORTE")).toBe(1);
    expect(getElementOrderRank("Conhecimento")).toBe(2);
    expect(getElementOrderRank("energia")).toBe(3);
    expect(getElementOrderRank("Medo")).toBe(4);
    expect(getElementOrderRank("Realidade")).toBe(5);
    expect(getElementOrderRank("Variável")).toBe(5);
    expect(getElementOrderRank(undefined)).toBe(5);
  });

  it("sorts threats by canonical element, numeric VD ascending (special VDs last), then name", () => {
    const sorted = sortThreatsCanonically([
      { name: "Policial", element: "Realidade", vd: 20 },
      { name: "Zumbi de Sangue", element: "Sangue", vd: 20 },
      { name: "Anomalia", element: "Energia", vd: 380 },
      { name: "Aberração de Carne", element: "Sangue", vd: 40 },
      { name: "Entidade Desconhecida", element: "Sangue", vd: "?" },
      { name: "Esqueleto de Lodo", element: "Morte", vd: 20 },
      { name: "Besta de Sangue", element: "Sangue", vd: 20 },
      { name: "Estrangeiro", element: "Conhecimento", vd: 320 },
      { name: "Degolificada", element: "Medo", vd: 320 },
    ]);

    expect(sorted.map((t) => `${t.element}:${t.vd}:${t.name}`)).toEqual([
      "Sangue:20:Besta de Sangue",
      "Sangue:20:Zumbi de Sangue",
      "Sangue:40:Aberração de Carne",
      "Sangue:?:Entidade Desconhecida",
      "Morte:20:Esqueleto de Lodo",
      "Conhecimento:320:Estrangeiro",
      "Energia:380:Anomalia",
      "Medo:320:Degolificada",
      "Realidade:20:Policial",
    ]);
  });

  it("sorts rituals by canonical element, circle ascending, then pt-BR name", () => {
    const sorted = sortRitualsCanonically([
      { name: "Cinerária", element: "Medo", circle: 1 },
      { name: "Cicatrização", element: "Morte", circle: 1 },
      { name: "Descarnar", element: "Sangue", circle: 2 },
      { name: "Amaldiçoar Arma", element: "Sangue", circle: 1 },
      { name: "Armadura de Sangue", element: "Sangue", circle: 1 },
      { name: "Coincidência Forçada", element: "Energia", circle: 1 },
      { name: "Compreensão Paranormal", element: "Conhecimento", circle: 1 },
    ]);

    expect(sorted.map((r) => `${r.element}:${r.circle}:${r.name}`)).toEqual([
      "Sangue:1:Amaldiçoar Arma",
      "Sangue:1:Armadura de Sangue",
      "Sangue:2:Descarnar",
      "Morte:1:Cicatrização",
      "Conhecimento:1:Compreensão Paranormal",
      "Energia:1:Coincidência Forçada",
      "Medo:1:Cinerária",
    ]);
  });

  it("sorts powers and curses by canonical element then pt-BR name", () => {
    const powers = sortPowersCanonically([
      { name: "Golpe de Sorte", element: "Energia" },
      { name: "Sangue de Ferro", element: "Sangue" },
      { name: "Potencial Aprimorado", element: "Morte" },
      { name: "Aprender Ritual", element: undefined },
      { name: "Expansão de Conhecimento", element: "Conhecimento" },
    ]);
    expect(powers.map((p) => p.name)).toEqual([
      "Sangue de Ferro",
      "Potencial Aprimorado",
      "Expansão de Conhecimento",
      "Golpe de Sorte",
      "Aprender Ritual",
    ]);

    const curses = sortByElementThenName([
      { name: "Energética", element: "Energia" },
      { name: "Sanguinária", element: "Sangue" },
      { name: "Consumidora", element: "Morte" },
    ]);
    expect(curses.map((c) => c.name)).toEqual([
      "Sanguinária",
      "Consumidora",
      "Energética",
    ]);
    expect(parseNumericVd("Variável")).toBe(Number.POSITIVE_INFINITY);
  });
});
