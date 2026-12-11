import { describe, expect, it } from "vitest";
import type { Threat, TrailDefinition } from "@/types/ordem";
import {
  buildTrailAbilitiesByNex,
  clampThreatPv,
  extractTrailMilestoneMap,
  getTrailMilestoneSpecs,
  isThreatBloodied,
  normalizeHomebrewThreat,
  parseCritSpec,
  rollThreatD20Test,
  rollThreatDamageFormula,
} from "../homebrew-helpers";

describe("Homebrew Trails (4 marcos NEX & Sobrevivente)", () => {
  it("retorna os 4 marcos oficiais (10, 40, 65, 99) para classes padrão e 2 estágios para Sobrevivente", () => {
    expect(getTrailMilestoneSpecs("combatente").map((s) => s.nex)).toEqual([
      10, 40, 65, 99,
    ]);
    expect(getTrailMilestoneSpecs("ocultista").map((s) => s.nex)).toEqual([
      10, 40, 65, 99,
    ]);
    expect(getTrailMilestoneSpecs("sobrevivente").map((s) => s.nex)).toEqual([
      2, 4,
    ]);
  });

  it("salva apenas marcos preenchidos em ordem crescente e hidrata corretamente na edição", () => {
    const built = buildTrailAbilitiesByNex("especialista", {
      10: { name: "Olho Tático", description: "+2 em Percepção." },
      40: { name: "", description: "" },
      65: { name: "Plano Perfeito", description: "Gasta 2 PE para +5." },
      99: { name: "Mente Suprema", description: "Crítico automático 1x/cena." },
    });

    expect(built.map((a) => a.nex)).toEqual([10, 65, 99]);
    expect(built[0].name).toBe("Olho Tático");
    expect(built[2].name).toBe("Mente Suprema");

    const trail: TrailDefinition = {
      id: "hb-trail-1",
      classId: "especialista",
      name: "Estrategista",
      source: "homebrew",
      description: "Trilha tática",
      abilitiesByNex: built,
    };

    const hydrated = extractTrailMilestoneMap(trail);
    expect(hydrated[10].name).toBe("Olho Tático");
    expect(hydrated[40].name).toBe("");
    expect(hydrated[65].name).toBe("Plano Perfeito");
    expect(hydrated[99].name).toBe("Mente Suprema");
  });

  it("mantém compatibilidade retroativa com trilhas antigas de apenas 1 habilidade", () => {
    const legacyTrail: TrailDefinition = {
      id: "hb-legacy",
      classId: "combatente",
      name: "Legada",
      source: "homebrew",
      description: "Antiga",
      abilitiesByNex: [
        { nex: 10, name: "Golpe Inicial", description: "+1d6 de dano" },
      ],
    };

    const hydrated = extractTrailMilestoneMap(legacyTrail);
    expect(hydrated[10].name).toBe("Golpe Inicial");
    expect(hydrated[40]).toEqual({ name: "", description: "" });
    expect(hydrated[65]).toEqual({ name: "", description: "" });
    expect(hydrated[99]).toEqual({ name: "", description: "" });
  });
});

describe("Homebrew Creatures (migração, PV e rolagens)", () => {
  it("migra criatura homebrew antiga sem pvAtual/perícias completas mantendo dados salvos", () => {
    const legacy = {
      id: "hb-threat-old",
      name: "Aberração Antiga",
      vd: 60,
      element: "Morte",
      size: "Grande",
      type: "Criatura",
      pv: 120,
      defense: 22,
      displacement: "9m",
      disturbingPresence: { dt: 18, damage: "3d6" },
      attributes: { AGI: 2, FOR: 4, INT: 1, PRE: 2, VIG: 4 },
      saves: { fortitude: 10, reflexos: 5, vontade: 5 },
      skills: [],
      resistances: "Morte 10",
      attacks: [],
      abilities: [],
      description: "Criatura legada",
      isHomebrew: true,
    } as Threat;

    const normalized = normalizeHomebrewThreat(legacy);
    expect(normalized.pv).toBe(120);
    expect(normalized.pvAtual).toBe(120);
    expect(normalized.skills.map((s) => s.name)).toEqual([
      "Fortitude",
      "Reflexos",
      "Vontade",
      "Iniciativa",
      "Percepção",
    ]);
    expect(normalized.skills[0].bonus).toBe(10);
  });

  it("calcula clamp de PV e estado MACHUCADO corretamente", () => {
    expect(clampThreatPv(150, 100)).toBe(100);
    expect(clampThreatPv(-15, 100)).toBe(0);
    expect(isThreatBloodied(50, 100)).toBe(true);
    expect(isThreatBloodied(51, 100)).toBe(false);
    expect(isThreatBloodied(0, 100)).toBe(false);
  });

  it("rola d20 pegando maior para valor > 0, menor de 2d20 para valor 0 e detecta crítico/desastre", () => {
    // 3d20 com valores determinísticos: 4, 19, 11 -> maior = 19 (crítico se margem 19)
    const seq = [3 / 20, 18 / 20, 10 / 20];
    let i = 0;
    const resCrit = rollThreatD20Test(3, 12, 19, () => seq[i++]);
    expect(resCrit.mode).toBe("highest");
    expect(resCrit.diceRolled).toEqual([4, 19, 11]);
    expect(resCrit.chosen).toBe(19);
    expect(resCrit.total).toBe(31);
    expect(resCrit.isCrit).toBe(true);
    expect(resCrit.isNat1).toBe(false);

    // Atributo 0: 2d20 pegando o menor -> [15, 1] -> chosen = 1 (Desastre)
    const seqZero = [14 / 20, 0 / 20];
    let j = 0;
    const resZero = rollThreatD20Test(0, 0, 20, () => seqZero[j++]);
    expect(resZero.mode).toBe("lowest");
    expect(resZero.diceRolled).toEqual([15, 1]);
    expect(resZero.chosen).toBe(1);
    expect(resZero.isNat1).toBe(true);
  });

  it("interpreta especificação de crítico e rola dano normal e crítico multiplicando apenas os dados", () => {
    expect(parseCritSpec("19/x3")).toEqual({
      threatRange: 19,
      critMultiplier: 3,
    });

    // RNG sempre retorna 0.5 -> d10 = 6, d6 = 4
    const fixedRng = () => 0.5;
    const normal = rollThreatDamageFormula("2d10+10", 1, fixedRng);
    expect(normal.diceRolled).toEqual([6, 6]);
    expect(normal.bonus).toBe(10);
    expect(normal.total).toBe(22);

    // Crítico x3: 6d10 + 10 = 36 + 10 = 46 (não multiplica o +10)
    const crit = rollThreatDamageFormula("2d10+10", 3, fixedRng);
    expect(crit.diceRolled.length).toBe(6);
    expect(crit.bonus).toBe(10);
    expect(crit.total).toBe(46);

    // Fórmula composta: 3d6+5 + 2d6 Sangue -> 5 dados d6 (cada = 4) + 5 = 25
    const multi = rollThreatDamageFormula("3d6+5 + 2d6 Sangue", 1, fixedRng);
    expect(multi.diceRolled.length).toBe(5);
    expect(multi.bonus).toBe(5);
    expect(multi.total).toBe(25);
  });
});
