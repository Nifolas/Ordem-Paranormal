import { describe, expect, it } from "vitest";
import { BASE_RITUALS } from "@/data/rituals";
import { COMMUNITY_RITUALS } from "@/data/supplements";
import { rollDiceFormula } from "@/engine/sheetCalculator";
import {
  applyDamageBonusToFormula,
  resolveRitualDamage,
  RITUAL_DAMAGE_CATALOG,
} from "@/lib/ritual-damage";
import type { AgentRitual, RitualVersion } from "@/types/ordem";

describe("rollDiceFormula for ritual damage", () => {
  const fixedHalf = () => 0.5; // d6 -> 4, d8 -> 5, d10 -> 6, d12 -> 7

  it("rolls XdY, XdY+Z, XdY-Z, compound expressions, multipliers and flat values", () => {
    expect(rollDiceFormula({ formula: "3d6", rng: fixedHalf }).total).toBe(12);
    expect(rollDiceFormula({ formula: "2d8+2", rng: fixedHalf }).total).toBe(12);
    expect(rollDiceFormula({ formula: "2d6-1", rng: fixedHalf }).total).toBe(7);
    expect(rollDiceFormula({ formula: "2d6+1d8+2", rng: fixedHalf }).total).toBe(15);
    expect(rollDiceFormula({ formula: "4d6+4d6", rng: fixedHalf }).total).toBe(32);
    expect(rollDiceFormula({ formula: "3d10x10", rng: fixedHalf }).total).toBe(180);
    expect(rollDiceFormula({ formula: "100", rng: fixedHalf }).total).toBe(100);
  });

  it("applies extra damage bonuses cleanly", () => {
    expect(applyDamageBonusToFormula("3d8+3", 2)).toBe("3d8+3+2");
    expect(applyDamageBonusToFormula("6d6", -2)).toBe("6d6-2");
    expect(applyDamageBonusToFormula("6d6", 0)).toBe("6d6");
    expect(
      rollDiceFormula({
        formula: applyDamageBonusToFormula("2d8+2", 4),
        rng: fixedHalf,
      }).total
    ).toBe(16);
  });
});

describe("Compendium ritual damage audit (Normal, Discente, Verdadeiro)", () => {
  const allCompendiumRituals = [...BASE_RITUALS, ...COMMUNITY_RITUALS];

  it("every ritual with damageByVersion has valid, rollable formulas across all mapped versions", () => {
    let mappedRituals = 0;
    let normalCount = 0;
    let discenteCount = 0;
    let verdadeiroCount = 0;

    for (const ritual of allCompendiumRituals) {
      if (!ritual.damageByVersion) continue;
      mappedRituals += 1;
      const versions: RitualVersion[] = ["Normal", "Discente", "Verdadeira"];

      for (const ver of versions) {
        const spec = resolveRitualDamage(ritual, ver);
        if (!spec) continue;
        if (ver === "Normal") normalCount += 1;
        if (ver === "Discente") discenteCount += 1;
        if (ver === "Verdadeira") verdadeiroCount += 1;

        const rolled = rollDiceFormula({ formula: spec.damage });
        expect(Number.isFinite(rolled.total)).toBe(true);
        expect(rolled.total).toBeGreaterThan(0);
      }
    }

    expect(mappedRituals).toBeGreaterThanOrEqual(70);
    expect(normalCount).toBeGreaterThan(50);
    expect(discenteCount).toBeGreaterThan(30);
    expect(verdadeiroCount).toBeGreaterThan(40);
  });

  it("validates consolidated formulas for key official & supplement rituals", () => {
    const byId = new Map(allCompendiumRituals.map((r) => [r.id, r]));

    // Decadência: Normal 2d8+2, Discente 3d8+3, Verdadeiro 8d8+8
    const decadencia = byId.get("decadencia")!;
    expect(resolveRitualDamage(decadencia, "Normal")?.damage).toBe("2d8+2");
    expect(resolveRitualDamage(decadencia, "Discente")?.damage).toBe("3d8+3");
    expect(resolveRitualDamage(decadencia, "Verdadeira")?.damage).toBe("8d8+8");

    // Perturbação: sem dano no Normal, 3d6 no Discente e Verdadeiro
    const perturbacao = byId.get("perturbacao")!;
    expect(resolveRitualDamage(perturbacao, "Normal")).toBeNull();
    expect(resolveRitualDamage(perturbacao, "Discente")?.damage).toBe("3d6");
    expect(resolveRitualDamage(perturbacao, "Verdadeira")?.damage).toBe("3d6");

    // Consumir Manancial: dano apenas no Verdadeiro (3d6 Morte)
    const manancial = byId.get("consumir_manancial")!;
    expect(resolveRitualDamage(manancial, "Normal")).toBeNull();
    expect(resolveRitualDamage(manancial, "Discente")).toBeNull();
    expect(resolveRitualDamage(manancial, "Verdadeira")?.damage).toBe("3d6");

    // Tentáculos de Lodo: expressão composta 4d6+4d6 e 6d6+6d6
    const tentaculos = byId.get("tentaculos_de_lodo")!;
    expect(resolveRitualDamage(tentaculos, "Normal")?.damage).toBe("4d6+4d6");
    expect(resolveRitualDamage(tentaculos, "Verdadeira")?.damage).toBe("6d6+6d6");

    // Deflagração de Energia: multiplicador 3d10x10 e 4d10x10
    const deflagracao = byId.get("deflagracao_de_energia")!;
    expect(resolveRitualDamage(deflagracao, "Normal")?.damage).toBe("3d10x10");
    expect(resolveRitualDamage(deflagracao, "Discente")?.damage).toBe("3d10x10");
    expect(resolveRitualDamage(deflagracao, "Verdadeira")?.damage).toBe("4d10x10");

    // Mudança Gravitacional: Discente soma +10d8 sobre 6d6 -> 6d6+10d8
    const grav = byId.get("gdc_mudanca_gravitacional")!;
    expect(resolveRitualDamage(grav, "Normal")?.damage).toBe("6d6");
    expect(resolveRitualDamage(grav, "Discente")?.damage).toBe("6d6+10d8");
  });

  it("supports legacy saved rituals via catalog fallback without overwriting manual edits", () => {
    const legacySaved: AgentRitual = {
      id: "rit-legacy-999",
      name: "Eletrocussão",
      element: "Energia",
      circle: 1,
      execution: "padrão",
      range: "curto",
      target: "1 ser",
      duration: "instantânea",
      resistance: "Fortitude parcial",
      peCost: 1,
      description: "Causa 3d6 de dano de Energia.",
    };

    expect(resolveRitualDamage(legacySaved, "Normal")?.damage).toBe("3d6");
    expect(resolveRitualDamage(legacySaved, "Discente")?.damage).toBe("6d6");
    expect(resolveRitualDamage(legacySaved, "Verdadeira")?.damage).toBe("8d6");

    const manuallyEdited: AgentRitual = {
      ...legacySaved,
      damageByVersion: {
        normal: { damage: "4d6+2", damageType: "Energia", halfOnResist: true },
      },
    };
    expect(resolveRitualDamage(manuallyEdited, "Normal")?.damage).toBe("4d6+2");
    expect(resolveRitualDamage(manuallyEdited, "Discente")).toBeNull();
    expect(Object.keys(RITUAL_DAMAGE_CATALOG).length).toBeGreaterThanOrEqual(70);
  });
});
