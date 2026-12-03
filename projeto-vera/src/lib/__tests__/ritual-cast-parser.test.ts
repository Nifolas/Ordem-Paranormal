import { describe, expect, it } from "vitest";
import { BASE_RITUALS } from "@/data/rituals";
import { parseRitualCastEffect } from "@/lib/ritual-cast-parser";
import type { AgentRitual } from "@/types/ordem";

const byId = new Map(BASE_RITUALS.map((r) => [r.id, r]));

describe("parseRitualCastEffect", () => {
  it("classifies Cicatrização as heal (ally_or_self) with inherited aging side effect across all versions", () => {
    const cic = byId.get("cicatrizacao")!;
    const normal = parseRitualCastEffect(cic, "Normal");
    const discente = parseRitualCastEffect(cic, "Discente");
    const verdadeiro = parseRitualCastEffect(cic, "Verdadeira");

    expect(normal.rollKind).toBe("heal");
    expect(normal.rollFormula).toBe("3d8+3");
    expect(normal.targetScope).toBe("ally_or_self");
    expect(normal.sideEffects).toContain("Alvo envelhece 1 ano");

    expect(discente.rollKind).toBe("heal");
    expect(discente.rollFormula).toBe("5d8+5");
    expect(discente.sideEffects).toContain("Alvo envelhece 1 ano");

    expect(verdadeiro.rollKind).toBe("heal");
    expect(verdadeiro.rollFormula).toBe("7d8+7");
    expect(verdadeiro.sideEffects).toContain("Alvo envelhece 1 ano");
  });

  it("classifies Tela de Ruído and Consumir Manancial Temp PV without confusing with normal heal", () => {
    const tela = byId.get("tela_de_ruido")!;
    expect(parseRitualCastEffect(tela, "Normal").rollKind).toBe("temp_pv");
    expect(parseRitualCastEffect(tela, "Normal").rollFormula).toBe("30");
    expect(parseRitualCastEffect(tela, "Normal").targetScope).toBe("personal");
    expect(parseRitualCastEffect(tela, "Discente").rollFormula).toBe("60");
    expect(parseRitualCastEffect(tela, "Verdadeira").targetScope).toBe("ally_or_self");

    const manancial = byId.get("consumir_manancial")!;
    expect(parseRitualCastEffect(manancial, "Normal").rollKind).toBe("temp_pv");
    expect(parseRitualCastEffect(manancial, "Normal").rollFormula).toBe("3d6");
    expect(parseRitualCastEffect(manancial, "Discente").rollFormula).toBe("6d6");
    const manVerd = parseRitualCastEffect(manancial, "Verdadeira");
    expect(manVerd.rollKind).toBe("damage");
    expect(manVerd.targetScope).toBe("drain");
    expect(manVerd.drainGrantsTempPv).toBe(true);
  });

  it("classifies Hemofagia as drain and Decadência as offensive damage", () => {
    const hemo = byId.get("hemofagia")!;
    const hNorm = parseRitualCastEffect(hemo, "Normal");
    expect(hNorm.rollKind).toBe("damage");
    expect(hNorm.rollFormula).toBe("6d6");
    expect(hNorm.targetScope).toBe("drain");
    expect(hNorm.drainHealFraction).toBe(0.5);

    const dec = byId.get("decadencia")!;
    expect(parseRitualCastEffect(dec, "Normal").targetScope).toBe("offensive");
    expect(parseRitualCastEffect(dec, "Normal").rollFormula).toBe("2d8+2");
    expect(parseRitualCastEffect(dec, "Discente").rollFormula).toBe("3d8+3");
    expect(parseRitualCastEffect(dec, "Verdadeira").rollFormula).toBe("8d8+8");
  });

  it("avoids false positives on test dice penalties/bonuses and dice pools", () => {
    const contato = byId.get("contato_paranormal")!;
    const cNorm = parseRitualCastEffect(contato, "Normal");
    expect(cNorm.rollKind).toBe("none");
    expect(cNorm.targetScope).toBe("personal");
    expect(cNorm.buffs.length).toBeGreaterThan(0);

    const fort = byId.get("fortalecimento_sensorial")!;
    expect(parseRitualCastEffect(fort, "Normal").rollKind).toBe("none");

    const espirais = byId.get("espirais_da_perdicao")!;
    expect(parseRitualCastEffect(espirais, "Normal").rollKind).toBe("none");
    expect(parseRitualCastEffect(espirais, "Discente").rollKind).toBe("none");

    const armadura = byId.get("armadura_de_sangue")!;
    const aNorm = parseRitualCastEffect(armadura, "Normal");
    expect(aNorm.rollKind).toBe("none");
    expect(aNorm.targetScope).toBe("personal");
    expect(aNorm.sheetEffect?.label).toContain("+5 Defesa");
  });

  it("uses fallback parser cleanly on custom homebrew rituals", () => {
    const hbHeal: AgentRitual = {
      id: "hb-bencao",
      name: "Bênção Vital",
      element: "Sangue",
      circle: 1,
      execution: "padrão",
      range: "curto",
      target: "1 aliado",
      duration: "instantânea",
      resistance: "nenhuma",
      peCost: 1,
      description: "Recupera 2d6+2 PV do alvo e remove fadiga.",
    };
    const parsed = parseRitualCastEffect(hbHeal, "Normal");
    expect(parsed.rollKind).toBe("heal");
    expect(parsed.rollFormula).toBe("2d6+2");
    expect(parsed.targetScope).toBe("ally_or_self");
  });
});
