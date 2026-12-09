import { describe, expect, it } from "vitest";
import {
  buildAgentUpsertPayload,
  isFullAgent,
  resolveAgentMerge,
  toEpoch,
} from "@/lib/supabase/cloud-merge";
import { buildAgentStubFromSummary } from "@/lib/supabase/cloud-sync";
import { migrateAgentSkillList } from "@/data/skills";
import { createDefaultSkills } from "@/data/skills";
import type { Agent } from "@/types/ordem";

function makeAgent(pv: number, updatedAt: string): Agent {
  const stub = buildAgentStubFromSummary({
    id: "a1",
    name: "Teste",
    class_name: "Combatente",
    nex: 35,
    avatar_url: null,
    updated_at: updatedAt,
  });
  return {
    ...stub,
    cloudStub: undefined,
    skills: createDefaultSkills(),
    status: { ...stub.status, pv: { ...stub.status.pv, current: pv } },
    updatedAt,
  };
}

describe("persistência na nuvem", () => {
  it("payload do upsert carrega pvAtual novo e updated_at atualizado", () => {
    const before = makeAgent(37, "2026-12-09T10:00:00.000Z");
    const now = "2026-12-09T10:05:00.000Z";
    const edited: Agent = {
      ...before,
      status: { ...before.status, pv: { ...before.status.pv, current: 25 } },
      updatedAt: now,
    };
    const payload = buildAgentUpsertPayload("u1", edited, "Combatente", null);
    const data = payload.data as Agent;
    expect(data.status.pv.current).toBe(25);
    expect(payload.user_id).toBe("u1");
    expect(payload.updated_at).toBe(now);
    expect(data.updatedAt).toBe(now);
    expect("cloudStub" in data).toBe(false);
  });

  it("compara instantes, não strings (Z vs +00:00)", () => {
    expect(toEpoch("2026-12-09T10:00:00.5+00:00")).toBe(
      toEpoch("2026-12-09T10:00:00.500Z")
    );
    expect(toEpoch("lixo")).toBe(0);
  });

  it("reload: nuvem com PV 25 (mais nova) vence cache local com PV 37", () => {
    const local = makeAgent(37, "2026-12-09T10:00:00.000Z");
    const decision = resolveAgentMerge("2026-12-09T10:05:00+00:00", local);
    expect(decision.source).toBe("cloud");
    expect(decision.needsPush).toBe(false);
  });

  it("reload: cache local mais novo (PV 25) vence e é reenviado, nunca sobrescrito", () => {
    const local = makeAgent(25, "2026-12-09T10:05:00.000Z");
    const decision = resolveAgentMerge("2026-12-09T10:00:00+00:00", local);
    expect(decision.source).toBe("local");
    expect(decision.needsPush).toBe(true);
  });

  it("empate de timestamps mantém local sem reenviar", () => {
    const local = makeAgent(25, "2026-12-09T10:00:00.000Z");
    const decision = resolveAgentMerge("2026-12-09T10:00:00+00:00", local);
    expect(decision.source).toBe("local");
    expect(decision.needsPush).toBe(false);
  });

  it("stub da listagem nunca é considerado ficha completa, mesmo após migrate", () => {
    const stub = buildAgentStubFromSummary({
      id: "s",
      name: "Stub",
      class_name: "Combatente",
      nex: 5,
      avatar_url: null,
      updated_at: "2026-12-09T10:00:00Z",
    });
    expect(isFullAgent(stub)).toBe(false);
    expect(isFullAgent(migrateAgentSkillList(stub))).toBe(false);
  });

  it("migrateAgentSkillList preserva PV/SAN/PE, habilidades, rituais e inventário", () => {
    const base = makeAgent(25, "2026-12-09T10:00:00.000Z");
    const agent: Agent = {
      ...base,
      patente: "Agente Especial",
      status: {
        ...base.status,
        san: { ...base.status.san, current: 12 },
        pe: { ...base.status.pe, current: 7 },
      },
    };
    const m = migrateAgentSkillList(agent);
    expect(m.status.pv.current).toBe(25);
    expect(m.status.san.current).toBe(12);
    expect(m.status.pe.current).toBe(7);
    expect(m.nex).toBe(35);
    expect(m.patente).toBe("Agente Especial");
    expect(m.abilities).toEqual(agent.abilities);
    expect(m.rituals).toEqual(agent.rituals);
    expect(m.inventory).toEqual(agent.inventory);
  });
});
