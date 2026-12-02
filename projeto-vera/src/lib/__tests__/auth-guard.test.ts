import { describe, expect, it, beforeEach } from "vitest";
import { buildLoginUrl, sanitizeInternalRedirect } from "../auth-guard";
import { useAppStore } from "@/store/useAppStore";
import type { Agent } from "@/types/ordem";

describe("auth-guard helpers", () => {
  it("accepts safe internal paths and rejects external or loop redirects", () => {
    expect(sanitizeInternalRedirect("/agentes/novo")).toBe("/agentes/novo");
    expect(sanitizeInternalRedirect("/campanhas?tab=ativos")).toBe(
      "/campanhas?tab=ativos"
    );
    expect(sanitizeInternalRedirect("https://evil.com/phish")).toBe("/agentes");
    expect(sanitizeInternalRedirect("//evil.com/phish")).toBe("/agentes");
    expect(sanitizeInternalRedirect("/\\evil.com")).toBe("/agentes");
    expect(sanitizeInternalRedirect("/login")).toBe("/agentes");
    expect(sanitizeInternalRedirect("/login?redirect=/agentes")).toBe(
      "/agentes"
    );
    expect(sanitizeInternalRedirect(null, "/compendio")).toBe("/compendio");
  });

  it("builds /login URLs with redirect, motivo and optional tab", () => {
    expect(
      buildLoginUrl({
        redirect: "/agentes/novo",
        motivo: "conta-obrigatoria",
      })
    ).toBe("/login?redirect=%2Fagentes%2Fnovo&motivo=conta-obrigatoria");

    expect(
      buildLoginUrl({
        redirect: "/campanhas",
        motivo: "conta-obrigatoria",
        tab: "criar",
      })
    ).toBe("/login?redirect=%2Fcampanhas&motivo=conta-obrigatoria&tab=criar");

    expect(
      buildLoginUrl({
        redirect: "https://evil.com",
        motivo: "conta-obrigatoria",
      })
    ).toBe("/login?motivo=conta-obrigatoria");
  });
});

describe("useAppStore authentication guard", () => {
  beforeEach(() => {
    useAppStore.getState().clearSessionMemory();
  });

  it("blocks agent and campaign creation when unauthenticated (activeScopeId is null)", () => {
    const store = useAppStore.getState();
    expect(store.activeScopeId).toBeNull();

    const dummyAgent = {
      id: "agent-test-1",
      name: "Teste",
      skills: {},
    } as unknown as Agent;

    expect(store.addAgent(dummyAgent)).toBe(false);
    expect(
      store.addCampaign({
        name: "Caso Bloqueado",
        description: "",
        agentIds: [],
        initiative: [],
        activeTurnIndex: 0,
        round: 1,
        gmNotes: "",
        clues: [],
      })
    ).toBeNull();
    expect(store.loadSampleAgents()).toEqual([]);
    expect(useAppStore.getState().agents).toHaveLength(0);
    expect(useAppStore.getState().campaigns).toHaveLength(0);
  });

  it("allows agent and campaign creation when authenticated (activeScopeId is set)", () => {
    useAppStore.setState({ activeScopeId: "user-123" });
    const store = useAppStore.getState();

    const dummyAgent = {
      id: "agent-test-2",
      name: "Arthur",
      skills: {},
    } as unknown as Agent;

    expect(store.addAgent(dummyAgent)).toBe(true);
    const createdCamp = store.addCampaign({
      name: "Caso Permitido",
      description: "Teste",
      agentIds: [],
      initiative: [],
      activeTurnIndex: 0,
      round: 1,
      gmNotes: "",
      clues: [],
    });

    expect(createdCamp).not.toBeNull();
    expect(useAppStore.getState().agents).toHaveLength(1);
    expect(useAppStore.getState().campaigns).toHaveLength(1);
  });
});
