import { describe, expect, it } from "vitest";
import {
  BASE_CURSES,
  BASE_ITEMS,
  BASE_MODIFICATIONS,
} from "@/data/equipment";
import { COMMUNITY_MODIFICATIONS } from "@/data/supplements";
import type { InventoryItem } from "@/types/ordem";
import {
  buildAppliedModificationEntry,
  detectItemModContext,
  getCompatibleCurses,
  getCompatibleModifications,
  getLegacyIncompatibleModifications,
  groupModificationsByCategory,
  removeOneModificationInstance,
} from "@/lib/equipment-mods";

function findBaseItem(id: string): InventoryItem {
  const found = BASE_ITEMS.find((i) => i.id === id);
  if (!found) throw new Error(`Base item not found: ${id}`);
  return { ...found, modifications: [], curses: [] };
}

describe("equipment-mods — compatibilidade de modificações e maldições", () => {
  it("Katana e Espada (Corpo a Corpo) recebem exatamente Certeira, Cruel, Discreta, Perigosa e Tática", () => {
    for (const weaponId of ["katana", "espada"]) {
      const weapon = findBaseItem(weaponId);
      const ctx = detectItemModContext(weapon);
      expect(ctx.target).toBe("arma_corpo_a_corpo");
      expect(ctx.label).toBe("Arma Corpo a Corpo");

      const compat = getCompatibleModifications(weapon, BASE_MODIFICATIONS);
      const ids = compat.map((e) => e.mod.id).sort();
      expect(ids).toEqual([
        "certeira",
        "cruel",
        "discreta",
        "perigosa",
        "tatica",
      ]);
      expect(compat.every((e) => e.canApply)).toBe(true);
    }
  });

  it("Arma corpo a corpo legada (sem weaponSubtype salvo) infere corretamente e não mostra mods de arma de fogo", () => {
    const legacyKatana: InventoryItem = {
      id: "legacy-1",
      name: "Katana Antiga",
      type: "Arma",
      category: 1,
      spaces: 2,
      quantity: 1,
      equipped: true,
      damageFormula: "1d10",
      damageType: "Corte",
      description: "Espada japonesa tradicional.",
    };
    const compat = getCompatibleModifications(legacyKatana, BASE_MODIFICATIONS);
    expect(compat.map((e) => e.mod.id).sort()).toEqual([
      "certeira",
      "cruel",
      "discreta",
      "perigosa",
      "tatica",
    ]);
  });

  it("Pistola (Arma de Fogo não automática) recebe apenas mods de arma de fogo, sem Certeira/Cruel/Perigosa, e bloqueia Compensador até aplicar Ferrolho Automático", () => {
    const pistola = findBaseItem("pistola");
    const ctx = detectItemModContext(pistola);
    expect(ctx.target).toBe("arma_fogo");
    expect(ctx.isAutomatic).toBe(false);

    const compat = getCompatibleModifications(pistola, BASE_MODIFICATIONS);
    const ids = compat.map((e) => e.mod.id).sort();
    expect(ids).toEqual([
      "alongada",
      "calibre_grosso",
      "compensador",
      "discreta",
      "ferrolho_automatico",
      "mira_laser",
      "mira_telescopica",
      "silenciador",
      "tatica",
      "visao_calor",
    ]);
    expect(ids).not.toContain("certeira");
    expect(ids).not.toContain("cruel");
    expect(ids).not.toContain("perigosa");

    const compEntry = compat.find((e) => e.mod.id === "compensador");
    expect(compEntry?.canApply).toBe(false);
    expect(compEntry?.blockedReason).toMatch(/autom[aá]tica|ferrolho/i);

    // Após aplicar Ferrolho Automático, Compensador fica liberado
    const ferrolhoMod = BASE_MODIFICATIONS.find(
      (m) => m.id === "ferrolho_automatico"
    )!;
    const pistolaAuto: InventoryItem = {
      ...pistola,
      modifications: [buildAppliedModificationEntry(ferrolhoMod, [])],
    };
    const compatAfter = getCompatibleModifications(
      pistolaAuto,
      BASE_MODIFICATIONS
    );
    const compAfter = compatAfter.find((e) => e.mod.id === "compensador");
    expect(compAfter?.canApply).toBe(true);
    expect(compAfter?.blockedReason).toBeUndefined();
  });

  it("Fuzil de Assalto (Arma de Fogo automática) libera Compensador diretamente", () => {
    const fuzil = findBaseItem("fuzil_assalto");
    const ctx = detectItemModContext(fuzil);
    expect(ctx.target).toBe("arma_fogo");
    expect(ctx.isAutomatic).toBe(true);

    const compat = getCompatibleModifications(fuzil, BASE_MODIFICATIONS);
    const compEntry = compat.find((e) => e.mod.id === "compensador");
    expect(compEntry?.canApply).toBe(true);

    const ferrolhoEntry = compat.find((e) => e.mod.id === "ferrolho_automatico");
    expect(ferrolhoEntry?.canApply).toBe(false);
    expect(ferrolhoEntry?.blockedReason).toMatch(/j[aá] [eé] autom[aá]tica/i);
  });

  it("Arco Composto (Disparo) recebe modificações de Corpo a Corpo / Disparo e zero mods de Arma de Fogo", () => {
    const arco = findBaseItem("arco_composto");
    const ctx = detectItemModContext(arco);
    expect(ctx.target).toBe("arma_disparo");
    expect(ctx.label).toBe("Arma de Disparo");

    const compat = getCompatibleModifications(arco, BASE_MODIFICATIONS);
    expect(compat.map((e) => e.mod.id).sort()).toEqual([
      "certeira",
      "cruel",
      "discreta",
      "perigosa",
      "tatica",
    ]);
  });

  it("Balas Curtas e Balas Longas recebem Dum Dum e Explosiva; Cartuchos, Flechas, Combustível e Foguete não", () => {
    for (const validAmmoId of ["balas_curtas", "balas_longas"]) {
      const ammo = findBaseItem(validAmmoId);
      const compat = getCompatibleModifications(ammo, BASE_MODIFICATIONS);
      expect(compat.map((e) => e.mod.id).sort()).toEqual([
        "dum_dum",
        "explosiva",
      ]);
    }

    for (const invalidAmmoId of [
      "cartuchos",
      "flechas",
      "combustivel",
      "foguete",
    ]) {
      const ammo = findBaseItem(invalidAmmoId);
      const compat = getCompatibleModifications(ammo, BASE_MODIFICATIONS);
      expect(compat).toEqual([]);
    }
  });

  it("Proteção Leve vs. Proteção Pesada vs. Escudo aplicam restrições exatas (Discreta, Blindada, Antibombas, Reforçada)", () => {
    const leve = findBaseItem("protecao_leve");
    const pesada = findBaseItem("protecao_pesada");
    const escudo = findBaseItem("escudo");

    expect(
      getCompatibleModifications(leve, BASE_MODIFICATIONS)
        .map((e) => e.mod.id)
        .sort()
    ).toEqual(["discreta_prot", "reforcada"]);

    expect(
      getCompatibleModifications(pesada, BASE_MODIFICATIONS)
        .map((e) => e.mod.id)
        .sort()
    ).toEqual(["antibombas", "blindada", "reforcada"]);

    expect(
      getCompatibleModifications(escudo, BASE_MODIFICATIONS)
        .map((e) => e.mod.id)
        .sort()
    ).toEqual(["reforcada"]);

    // Incompatibilidade mútua: Reforçada bloqueia Discreta e vice-versa
    const reforcadaMod = BASE_MODIFICATIONS.find((m) => m.id === "reforcada")!;
    const discretaProtMod = BASE_MODIFICATIONS.find(
      (m) => m.id === "discreta_prot"
    )!;

    const leveReforcada: InventoryItem = {
      ...leve,
      modifications: [buildAppliedModificationEntry(reforcadaMod, [])],
    };
    const discBlocked = getCompatibleModifications(
      leveReforcada,
      BASE_MODIFICATIONS
    ).find((e) => e.mod.id === "discreta_prot");
    expect(discBlocked?.canApply).toBe(false);
    expect(discBlocked?.blockedReason).toMatch(/refor[cç]ada/i);

    const leveDiscreta: InventoryItem = {
      ...leve,
      modifications: [buildAppliedModificationEntry(discretaProtMod, [])],
    };
    const refBlocked = getCompatibleModifications(
      leveDiscreta,
      BASE_MODIFICATIONS
    ).find((e) => e.mod.id === "reforcada");
    expect(refBlocked?.canApply).toBe(false);
    expect(refBlocked?.blockedReason).toMatch(/discreta/i);
  });

  it("Utensílio e Vestimenta (Acessório) recebem apenas Aprimorado, Discreto, Função Adicional e Instrumental; Aprimorado aceita 2ª aplicação só com Função Adicional", () => {
    for (const accId of ["utensilio", "vestimenta"]) {
      const acc = findBaseItem(accId);
      const compat = getCompatibleModifications(acc, BASE_MODIFICATIONS);
      expect(compat.map((e) => e.mod.id).sort()).toEqual([
        "aprimorado",
        "discreto_acess",
        "funcao_adicional",
        "instrumental",
      ]);

      // Aplica Aprimorado 1x sem Função Adicional -> bloqueia 2ª aplicação
      const aprimMod = BASE_MODIFICATIONS.find((m) => m.id === "aprimorado")!;
      const funcMod = BASE_MODIFICATIONS.find(
        (m) => m.id === "funcao_adicional"
      )!;
      const once: InventoryItem = {
        ...acc,
        modifications: [buildAppliedModificationEntry(aprimMod, [])],
      };
      const aprimCheck1 = getCompatibleModifications(
        once,
        BASE_MODIFICATIONS
      ).find((e) => e.mod.id === "aprimorado");
      expect(aprimCheck1?.canApply).toBe(false);
      expect(aprimCheck1?.maxApplications).toBe(1);

      // Com Função Adicional, Aprimorado permite 2ª aplicação
      const withFunc: InventoryItem = {
        ...once,
        modifications: [
          ...(once.modifications ?? []),
          buildAppliedModificationEntry(funcMod, once.modifications),
        ],
      };
      const aprimCheck2 = getCompatibleModifications(
        withFunc,
        BASE_MODIFICATIONS
      ).find((e) => e.mod.id === "aprimorado");
      expect(aprimCheck2?.canApply).toBe(true);
      expect(aprimCheck2?.maxApplications).toBe(2);

      // Aplica 2ª instância e depois remove 1 instância mantendo a 1ª
      const secondEntry = buildAppliedModificationEntry(
        aprimMod,
        withFunc.modifications
      );
      expect(secondEntry.id).toBe("aprimorado__2");
      const withTwo = [...(withFunc.modifications ?? []), secondEntry];
      const afterRemoveOne = removeOneModificationInstance(withTwo, "aprimorado");
      expect(afterRemoveOne.map((m) => m.id)).toEqual([
        "aprimorado",
        "funcao_adicional",
      ]);
    }
  });

  it("Itens sem modificações oficiais (Corda, Cicatrizante base) retornam vazio; Soqueira recebe mods corpo a corpo; Explosivos recebem mods de explosivo dos suplementos", () => {
    expect(
      getCompatibleModifications(findBaseItem("corda"), BASE_MODIFICATIONS)
    ).toEqual([]);
    expect(
      getCompatibleModifications(findBaseItem("cicatrizante"), BASE_MODIFICATIONS)
    ).toEqual([]);

    // Soqueira recebe modificações de arma corpo a corpo (regra oficial)
    const soqueiraMods = getCompatibleModifications(
      findBaseItem("soqueira"),
      BASE_MODIFICATIONS
    );
    expect(soqueiraMods.map((e) => e.mod.id).sort()).toEqual([
      "certeira",
      "cruel",
      "discreta",
      "perigosa",
      "tatica",
    ]);

    // Granada recebe Adesiva (Arquivos Secretos #4), mas Katana não
    const allMods = [...BASE_MODIFICATIONS, ...COMMUNITY_MODIFICATIONS];
    const granadaMods = getCompatibleModifications(
      findBaseItem("granada_fragmentacao"),
      allMods
    );
    expect(granadaMods.map((e) => e.mod.id)).toContain("as4_mod_adesiva");

    const katanaAllMods = getCompatibleModifications(
      findBaseItem("katana"),
      allMods
    );
    expect(katanaAllMods.map((e) => e.mod.id)).not.toContain("as4_mod_adesiva");
    expect(katanaAllMods.map((e) => e.mod.id)).not.toContain("alongada");
    expect(katanaAllMods.map((e) => e.mod.id)).not.toContain("discreta_prot");
  });

  it("Maldições filtram por tipo (Empuxo apenas Corpo a Corpo) e bloqueiam elementos opressores", () => {
    const katana = findBaseItem("katana");
    const pistola = findBaseItem("pistola");
    const leve = findBaseItem("protecao_leve");
    const utensilio = findBaseItem("utensilio");

    const katanaCurses = getCompatibleCurses(katana, BASE_CURSES);
    const pistolaCurses = getCompatibleCurses(pistola, BASE_CURSES);
    const protCurses = getCompatibleCurses(leve, BASE_CURSES);
    const accCurses = getCompatibleCurses(utensilio, BASE_CURSES);

    expect(katanaCurses.map((e) => e.curse.id)).toContain("empuxo");
    expect(pistolaCurses.map((e) => e.curse.id)).not.toContain("empuxo");
    expect(katanaCurses.map((e) => e.curse.id)).not.toContain("sadica");
    expect(katanaCurses.map((e) => e.curse.id)).not.toContain("pujanca");

    expect(protCurses.every((e) => e.curse.appliesTo === "Proteção")).toBe(true);
    expect(accCurses.every((e) => e.curse.appliesTo === "Acessório")).toBe(true);

    // Elemento opressor (Sangue bloqueia Morte)
    const lancinante = BASE_CURSES.find((c) => c.id === "lancinante")!;
    const katanaSangue: InventoryItem = {
      ...katana,
      curses: [
        {
          id: lancinante.id,
          name: lancinante.name,
          element: lancinante.element,
          description: lancinante.description,
        },
      ],
    };
    const erosiva = getCompatibleCurses(katanaSangue, BASE_CURSES).find(
      (e) => e.curse.id === "erosiva"
    );
    expect(erosiva?.canApply).toBe(false);
    expect(erosiva?.blockedReason).toMatch(/opressor.*sangue/i);
  });

  it("Detecta modificações legadas incompatíveis salvas na ficha para permitir remoção segura", () => {
    const katanaComLaser: InventoryItem = {
      ...findBaseItem("katana"),
      modifications: [
        {
          id: "mira_laser",
          name: "Mira Laser",
          description: "+2 na margem de ameaça.",
        },
        {
          id: "certeira",
          name: "Certeira",
          description: "+2 em testes de ataque.",
        },
      ],
    };
    const legacy = getLegacyIncompatibleModifications(
      katanaComLaser,
      BASE_MODIFICATIONS
    );
    expect(legacy.map((m) => m.id)).toEqual(["mira_laser"]);
  });

  it("Agrupa modificações por categoria para o Compêndio sem duplicar itens", () => {
    const groups = groupModificationsByCategory(BASE_MODIFICATIONS);
    const labels = groups.map((g) => g.label);
    expect(labels).toContain("Armas Corpo a Corpo e de Disparo");
    expect(labels).toContain("Armas de Fogo");
    expect(labels).toContain("Munições");
    expect(labels).toContain("Proteções");
    expect(labels).toContain("Acessórios");

    const totalGrouped = groups.reduce((acc, g) => acc + g.mods.length, 0);
    expect(totalGrouped).toBe(BASE_MODIFICATIONS.length);
  });
});
