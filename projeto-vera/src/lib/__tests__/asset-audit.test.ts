import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BASE_RITUALS } from "@/data/rituals";
import { BASE_THREATS } from "@/data/threats";
import {
  COMMUNITY_RELICS,
  COMMUNITY_RITUALS,
  COMMUNITY_THREATS,
} from "@/data/supplements";
import {
  CREATURE_APPEARANCES,
  getCreatureAppearance,
} from "@/data/creature-appearances";
import {
  buildGroupTokenGallery,
  groupBestiaryThreats,
  matchesBestiaryGroupSearch,
} from "@/lib/bestiary-groups";
import {
  CREATURE_IMAGE_MAP,
  CREATURE_VARIANTS_MAP,
  RITUAL_IMAGE_MAP,
  getCreatureImage,
  getCreatureVariants,
  getRitualImage,
} from "@/lib/asset-map";

function walkFiles(dir: string, basePublicDir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, basePublicDir));
    } else if (entry.isFile()) {
      const rel = "/" + path.relative(basePublicDir, full).replace(/\\/g, "/");
      out.push(rel);
    }
  }
  return out.sort();
}

describe("Asset Map Audit", () => {
  it("verifies all rituals, creatures, relics, and variants against public/", () => {
    const publicDir = path.resolve(process.cwd(), "public");
    const creatureFilesAll = walkFiles(path.join(publicDir, "creatures"), publicDir);

    const allRituals = [...BASE_RITUALS, ...COMMUNITY_RITUALS];
    const allThreats = [...BASE_THREATS, ...COMMUNITY_THREATS];

    // 1. No uppercase, spaces, or accents in any mapped asset path
    const invalidPaths: string[] = [];
    const allMappedPaths = new Set<string>([
      ...Object.values(CREATURE_IMAGE_MAP),
      ...Object.values(RITUAL_IMAGE_MAP),
      ...Object.values(CREATURE_VARIANTS_MAP).flatMap((v) => v.map((x) => x.src)),
    ]);
    for (const p of allMappedPaths) {
      if (/[A-Z\s\u00C0-\u017F]/.test(p)) {
        invalidPaths.push(p);
      }
      if (!fs.existsSync(path.join(publicDir, p.slice(1)))) {
        invalidPaths.push(`MISSING:${p}`);
      }
    }

    // 2. Check all rituals
    const brokenRitualPaths: string[] = [];
    for (const r of allRituals) {
      const img = getRitualImage(r, "dark");
      const imgLight = getRitualImage(r, "light");
      if (img && !fs.existsSync(path.join(publicDir, img.slice(1)))) {
        brokenRitualPaths.push(`${r.id} -> ${img}`);
      }
      if (imgLight && !fs.existsSync(path.join(publicDir, imgLight.slice(1)))) {
        brokenRitualPaths.push(`${r.id} (light) -> ${imgLight}`);
      }
    }

    // 3. Check all creatures & variants
    const brokenCreaturePaths: string[] = [];
    const deadPrimaryMatches: string[] = [];
    const linkedCreatureFiles = new Set<string>();
    let creaturesWithImage = 0;
    let creaturesWithMultipleVariants = 0;

    for (const c of allThreats) {
      const img = getCreatureImage(c);
      if (img) {
        creaturesWithImage++;
        linkedCreatureFiles.add(img);
        if (/(-morto|-morta|cad-3fver|sem-cabeca)/i.test(img)) {
          deadPrimaryMatches.push(`${c.id} -> ${img}`);
        }
        if (!fs.existsSync(path.join(publicDir, img.slice(1)))) {
          brokenCreaturePaths.push(`${c.id} -> ${img}`);
        }
      }
      const variants = getCreatureVariants(c);
      if (variants.length > 1) creaturesWithMultipleVariants++;
      for (const v of variants) {
        linkedCreatureFiles.add(v.src);
        if (!fs.existsSync(path.join(publicDir, v.src.slice(1)))) {
          brokenCreaturePaths.push(`${c.id} (${v.label}) -> ${v.src}`);
        }
      }
    }

    // Also include files mapped in CREATURE_VARIANTS_MAP & CREATURE_IMAGE_MAP
    const mappedInAssetMap = new Set<string>([
      ...Object.values(CREATURE_IMAGE_MAP),
      ...Object.values(CREATURE_VARIANTS_MAP).flatMap((v) => v.map((x) => x.src)),
    ]);
    const unmappedCreatureFiles = creatureFilesAll.filter((f) => !mappedInAssetMap.has(f));

    // 4. Verify all 4 Relics (Bestiary + Relíquias tab)
    for (const relic of COMMUNITY_RELICS) {
      expect(getCreatureImage(relic)).toBeTruthy();
    }
    expect(getCreatureImage({ id: "lb_o_diabo", name: "O Diabo" })).toBe(
      "/creatures/sangue/miniatura-o-diabo-em-calamidade.png"
    );
    expect(getCreatureImage({ id: "lb_o_deus_da_morte", name: "O Deus da Morte" })).toBe(
      "/creatures/morte/arte-do-deus-da-morte-no-livro-de-regras.png"
    );
    expect(getCreatureImage({ id: "magistrada", name: "A Magistrada (Máscara do Desespero)" })).toBe(
      "/creatures/conhecimento/miniatura-a-magistrada-em-desconjuracao.png"
    );
    const anfitriaoVariants = getCreatureVariants({
      id: "anfitriao",
      name: "O Anfitrião (Relíquia de Energia)",
    });
    expect(anfitriaoVariants.length).toBe(6);

    console.log(
      "FINAL SUMMARY:",
      JSON.stringify({
        creatureFilesTotal: creatureFilesAll.length,
        creaturesWithImage,
        creaturesTotal: allThreats.length,
        creaturesWithMultipleVariants,
        linkedCreatureFilesInCatalog: linkedCreatureFiles.size,
        mappedInAssetMapCount: mappedInAssetMap.size,
        unmappedCreatureFiles,
        anfitriaoVariants: anfitriaoVariants.map((v) => v.label),
      })
    );

    // 5. Verify 100% of catalog creatures have a dedicated non-mechanical visual appearance
    const missingAppearances: string[] = [];
    const mechanicalAppearances: string[] = [];
    for (const c of allThreats) {
      if (!CREATURE_APPEARANCES[c.id]) {
        missingAppearances.push(c.id);
      }
      const app = getCreatureAppearance(c);
      if (/(\d+d\d+|\+\d+|VD\s*\d+|DT\s*\d+|Criatura de )/i.test(app)) {
        mechanicalAppearances.push(`${c.id}: ${app}`);
      }
    }
    expect(missingAppearances).toEqual([]);
    expect(mechanicalAppearances).toEqual([]);

    // 6. Verify Bestiary grouping, Titã de Sangue independence + art, and bidirectional token-form sync
    const grouped = groupBestiaryThreats(allThreats);
    const titaGroup = grouped.find((g) => g.id === "lb_tita_de_sangue");
    expect(titaGroup).toBeTruthy();
    expect(getCreatureImage(titaGroup!.baseThreat)).toBe(
      "/creatures/sangue/variacao-zumbi-de-sangue-colossal-no-livro-de-regras.png"
    );
    expect(getCreatureVariants(titaGroup!.baseThreat).length).toBe(3);

    const zumbiGroup = grouped.find((g) => g.id === "lb_zumbi_de_sangue");
    expect(zumbiGroup).toBeTruthy();
    // Titã de Sangue must NOT be inside Zumbi de Sangue
    expect(zumbiGroup!.forms.some((f) => f.threat.id === "lb_tita_de_sangue")).toBe(false);
    // Prisioneiro and Bestial MUST be grouped inside Zumbi de Sangue
    expect(zumbiGroup!.forms.some((f) => f.threat.id === "mol_zumbi_prisioneiro")).toBe(true);
    expect(zumbiGroup!.forms.some((f) => f.threat.id === "lb_zumbi_de_sangue_bestial")).toBe(true);

    // Search for "Bestial" must match Zumbi de Sangue group and pre-select Bestial
    const bestialSearch = matchesBestiaryGroupSearch(zumbiGroup!, "Bestial");
    expect(bestialSearch.matched).toBe(true);
    expect(bestialSearch.matchedFormId).toBe("lb_zumbi_de_sangue_bestial");

    // Token gallery for Zumbi de Sangue must link Bestial tokens to Bestial's formThreatId
    const zumbiTokens = buildGroupTokenGallery(zumbiGroup!);
    const bestialToken = zumbiTokens.find((t) => t.src.includes("bestial"));
    expect(bestialToken?.formThreatId).toBe("lb_zumbi_de_sangue_bestial");
    expect(bestialToken?.formVd).toBe(100);

    // Aberração de Carne clones must be grouped inside lb_aberracao_de_carne
    expect(grouped.some((g) => g.id === "mol_var_aberracao_asquerosa")).toBe(false);
    const aberracaoGroup = grouped.find((g) => g.id === "lb_aberracao_de_carne");
    expect(aberracaoGroup!.forms.length).toBeGreaterThanOrEqual(3);

    const artlessGroups = grouped
      .filter((g) => !getCreatureImage(g.baseThreat))
      .map((g) => `${g.displayName} (${g.baseThreat.element}, ${g.baseThreat.source ?? "livro_basico"})`);
    console.log(
      "GROUPING SUMMARY:",
      JSON.stringify({
        rawThreats: allThreats.length,
        groupedCards: grouped.length,
        multiFormCards: grouped.filter((g) => g.forms.length > 1).length,
        artlessGroupCount: artlessGroups.length,
        artlessBaseBookGroups: grouped
          .filter((g) => !getCreatureImage(g.baseThreat) && (g.baseThreat.source ?? "livro_basico") === "livro_basico")
          .map((g) => g.displayName),
      })
    );

    expect(invalidPaths).toEqual([]);
    expect(brokenRitualPaths).toEqual([]);
    expect(brokenCreaturePaths).toEqual([]);
    expect(deadPrimaryMatches).toEqual([]);
  });
});
