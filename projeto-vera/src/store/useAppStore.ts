"use client";

import { create } from "zustand";
import type {
  Agent,
  AgentAbility,
  AgentRitual,
  AppBackupData,
  Campaign,
  HandoutDocument,
  HomebrewState,
  InitiativeEntry,
  InventoryItem,
  OriginDefinition,
  PowerDefinition,
  RollRecord,
  Threat,
  TrailDefinition,
} from "@/types/ordem";
import {
  BASE_THREATS,
  mergePersistedThreatsWithBase,
} from "@/data/threats";
import { createSeedAgents } from "@/data/seed-agents";
import { migrateAgentSkillList } from "@/data/skills";
import {
  readScopedStorage,
  writeScopedStorageSlices,
  type ScopedPersistedData,
} from "@/services/storage";
import { generateId } from "@/lib/utils";
import { getAgentEffectiveVitals } from "@/lib/ordem-rules";

interface AppStoreState {
  activeScopeId: string | null;
  storageHydrated: boolean;
  agents: Agent[];
  campaigns: Campaign[];
  threats: Threat[];
  homebrew: HomebrewState;
  handouts: HandoutDocument[];
  rollHistory: RollRecord[];
  activeToasts: RollRecord[];
  quickRollerOpen: boolean;
  quickDiceMod: number; // global +1d20 / -1d20 quick modifier

  // Account / Storage Scope Isolation
  switchStorageScope: (
    scopeId: string | null,
    cloudOverride?: {
      agents?: Agent[] | null;
      campaigns?: Campaign[] | null;
      homebrew?: Partial<HomebrewState> | null;
      handouts?: HandoutDocument[] | null;
    }
  ) => void;
  clearSessionMemory: () => void;
  upsertHydratedAgent: (agent: Agent) => void;
  upsertHydratedCampaign: (campaign: Campaign) => void;
  importGuestDataIntoCurrentAccount: (guest: ScopedPersistedData) => {
    importedAgents: number;
    importedCampaigns: number;
  };

  // UI Controls
  setQuickRollerOpen: (open: boolean) => void;
  setQuickDiceMod: (mod: number) => void;
  dismissToast: (id: string) => void;

  // Rolls
  pushRoll: (roll: Omit<RollRecord, "id" | "timestamp">) => RollRecord;
  clearRollHistory: () => void;

  // Agents (exigem sessão autenticada: activeScopeId !== null)
  loadSampleAgents: () => Agent[];
  addAgent: (agent: Agent) => boolean;
  updateAgent: (id: string, updater: (prev: Agent) => Agent) => void;
  duplicateAgent: (id: string) => Agent | null;
  deleteAgent: (id: string) => void;
  importAgent: (agent: Agent) => Agent | null;

  // Campaigns (exigem sessão autenticada: activeScopeId !== null)
  addCampaign: (
    campaign: Omit<Campaign, "id" | "createdAt" | "updatedAt">
  ) => Campaign | null;
  updateCampaign: (id: string, updater: (prev: Campaign) => Campaign) => void;
  deleteCampaign: (id: string) => void;
  sendThreatToCampaignInitiative: (
    campaignId: string,
    threat: Threat,
    initiativeValue: number
  ) => void;

  // Threats
  addThreat: (threat: Threat) => void;
  updateThreat: (id: string, updater: (prev: Threat) => Threat) => void;
  deleteThreat: (id: string) => void;
  toggleThreatEnigmaResolved: (id: string) => void;

  // Homebrew
  addHomebrewWeapon: (item: InventoryItem) => void;
  updateHomebrewWeapon: (item: InventoryItem) => void;
  deleteHomebrewWeapon: (id: string) => void;
  addHomebrewItem: (item: InventoryItem) => void;
  updateHomebrewItem: (item: InventoryItem) => void;
  deleteHomebrewItem: (id: string) => void;
  addHomebrewRitual: (ritual: AgentRitual) => void;
  updateHomebrewRitual: (ritual: AgentRitual) => void;
  deleteHomebrewRitual: (id: string) => void;
  addHomebrewAbility: (ability: AgentAbility) => void;
  updateHomebrewAbility: (ability: AgentAbility) => void;
  deleteHomebrewAbility: (id: string) => void;
  addHomebrewOrigin: (origin: OriginDefinition) => void;
  updateHomebrewOrigin: (origin: OriginDefinition) => void;
  deleteHomebrewOrigin: (id: string) => void;
  addHomebrewTrail: (trail: TrailDefinition) => void;
  updateHomebrewTrail: (trail: TrailDefinition) => void;
  deleteHomebrewTrail: (id: string) => void;
  addHomebrewPower: (power: PowerDefinition) => void;
  updateHomebrewPower: (power: PowerDefinition) => void;
  deleteHomebrewPower: (id: string) => void;
  importHomebrewPackage: (pkg: Partial<HomebrewState> & { threats?: Threat[] }) => void;

  // Handouts / Confidential Documents
  addHandout: (
    doc: Omit<HandoutDocument, "id" | "createdAt" | "updatedAt">
  ) => HandoutDocument;
  updateHandout: (
    id: string,
    updater: (prev: HandoutDocument) => HandoutDocument
  ) => void;
  deleteHandout: (id: string) => void;

  // Full Backup
  getBackupSnapshot: () => AppBackupData;
  restoreBackup: (backup: AppBackupData) => void;
}

const DEFAULT_HOMEBREW: HomebrewState = {
  weapons: [],
  items: [],
  rituals: [],
  abilities: [],
  origins: [],
  trails: [],
  powers: [],
  modifications: [],
  curses: [],
};

function mergeUniqueById<T extends { id: string }>(
  primary: T[],
  secondary: T[]
): T[] {
  const seen = new Set(primary.map((item) => item.id));
  return [...primary, ...secondary.filter((item) => !seen.has(item.id))];
}

export const useAppStore = create<AppStoreState>()((set, get) => ({
  activeScopeId: null,
  storageHydrated: false,
  agents: [],
  campaigns: [],
  threats: BASE_THREATS,
  homebrew: DEFAULT_HOMEBREW,
  handouts: [],
  rollHistory: [],
  activeToasts: [],
  quickRollerOpen: false,
  quickDiceMod: 0,

  switchStorageScope: (scopeId, cloudOverride) => {
    const local = readScopedStorage(scopeId);
    const localAgents = local.agents.map(migrateAgentSkillList);
    const cloudAgents = cloudOverride?.agents
      ? cloudOverride.agents.map(migrateAgentSkillList)
      : null;

    const finalAgents =
      cloudAgents !== null
        ? cloudAgents.length > 0
          ? mergeUniqueById(cloudAgents, localAgents)
          : localAgents
        : localAgents;

    const finalCampaigns =
      cloudOverride?.campaigns !== undefined && cloudOverride.campaigns !== null
        ? cloudOverride.campaigns.length > 0
          ? mergeUniqueById(cloudOverride.campaigns, local.campaigns)
          : local.campaigns
        : local.campaigns;

    const finalHomebrew: HomebrewState = {
      ...DEFAULT_HOMEBREW,
      ...(local.homebrew ?? {}),
      ...(cloudOverride?.homebrew ?? {}),
    };

    const finalHandouts =
      cloudOverride?.handouts && cloudOverride.handouts.length > 0
        ? mergeUniqueById(cloudOverride.handouts, local.handouts)
        : local.handouts;

    const mergedThreats = mergePersistedThreatsWithBase(local.threats ?? []);

    set({
      activeScopeId: scopeId,
      storageHydrated: true,
      agents: finalAgents,
      campaigns: finalCampaigns,
      threats: mergedThreats.length > 0 ? mergedThreats : BASE_THREATS,
      homebrew: finalHomebrew,
      handouts: finalHandouts,
      rollHistory: local.rollHistory ?? [],
      activeToasts: [],
    });
  },

  clearSessionMemory: () =>
    set({
      activeScopeId: null,
      agents: [],
      campaigns: [],
      threats: BASE_THREATS,
      homebrew: DEFAULT_HOMEBREW,
      handouts: [],
      rollHistory: [],
      activeToasts: [],
      quickRollerOpen: false,
    }),

  upsertHydratedAgent: (incoming) =>
    set((state) => {
      const migrated = migrateAgentSkillList(incoming);
      const exists = state.agents.some((a) => a.id === migrated.id);
      return {
        agents: exists
          ? state.agents.map((a) => (a.id === migrated.id ? migrated : a))
          : [migrated, ...state.agents],
      };
    }),

  upsertHydratedCampaign: (incoming) =>
    set((state) => {
      const exists = state.campaigns.some((c) => c.id === incoming.id);
      return {
        campaigns: exists
          ? state.campaigns.map((c) => (c.id === incoming.id ? incoming : c))
          : [incoming, ...state.campaigns],
      };
    }),

  importGuestDataIntoCurrentAccount: (guest) => {
    const state = get();
    const guestAgents = guest.agents.map(migrateAgentSkillList);
    const existingAgentIds = new Set(state.agents.map((a) => a.id));
    const newAgents = guestAgents.filter((a) => !existingAgentIds.has(a.id));

    const existingCampIds = new Set(state.campaigns.map((c) => c.id));
    const newCampaigns = guest.campaigns.filter(
      (c) => !existingCampIds.has(c.id)
    );

    const mergeList = <T extends { id: string }>(
      cur: T[] | undefined,
      inc?: T[]
    ): T[] => {
      const base = cur ?? [];
      if (!inc || inc.length === 0) return base;
      const seen = new Set(base.map((x) => x.id));
      return [...base, ...inc.filter((x) => !seen.has(x.id))];
    };

    set({
      agents: [...newAgents, ...state.agents],
      campaigns: [...newCampaigns, ...state.campaigns],
      handouts: mergeList(state.handouts, guest.handouts),
      homebrew: {
        weapons: mergeList(state.homebrew.weapons, guest.homebrew?.weapons),
        items: mergeList(state.homebrew.items, guest.homebrew?.items),
        rituals: mergeList(state.homebrew.rituals, guest.homebrew?.rituals),
        abilities: mergeList(
          state.homebrew.abilities,
          guest.homebrew?.abilities
        ),
        origins: mergeList(state.homebrew.origins, guest.homebrew?.origins),
        trails: mergeList(state.homebrew.trails, guest.homebrew?.trails),
        powers: mergeList(state.homebrew.powers, guest.homebrew?.powers),
        modifications: mergeList(
          state.homebrew.modifications,
          guest.homebrew?.modifications
        ),
        curses: mergeList(state.homebrew.curses, guest.homebrew?.curses),
      },
    });

    return {
      importedAgents: newAgents.length,
      importedCampaigns: newCampaigns.length,
    };
  },

      setQuickRollerOpen: (open) => set({ quickRollerOpen: open }),
      setQuickDiceMod: (mod) =>
        set({ quickDiceMod: Math.max(-5, Math.min(5, mod)) }),

      dismissToast: (id) =>
        set((state) => ({
          activeToasts: state.activeToasts.filter((t) => t.id !== id),
        })),

      pushRoll: (rollInput) => {
        const record: RollRecord = {
          ...rollInput,
          id: generateId("roll"),
          timestamp: new Date().toISOString(),
        };
        set((state) => ({
          rollHistory: [record, ...state.rollHistory].slice(0, 120),
          activeToasts: [record, ...state.activeToasts].slice(0, 3),
        }));
        if (typeof window !== "undefined") {
          window.setTimeout(() => {
            get().dismissToast(record.id);
          }, 6500);
        }
        return record;
      },

      clearRollHistory: () => set({ rollHistory: [] }),

      loadSampleAgents: () => {
        if (!get().activeScopeId) return [];
        const seeds = createSeedAgents();
        const existingIds = new Set(get().agents.map((a) => a.id));
        const toAdd = seeds.filter((s) => !existingIds.has(s.id));
        if (toAdd.length > 0) {
          set((state) => ({
            agents: [...toAdd, ...state.agents],
          }));
        }
        if (get().campaigns.length === 0) {
          const allAgents = get().agents;
          const now = new Date().toISOString();
          const demoCampaign: Campaign = {
            id: "seed-camp-biblioteca",
            name: "Caso 04: Sussurros na Biblioteca",
            description:
              "Desaparecimentos inexplicáveis na antiga Biblioteca Municipal apontam para uma membrana enfraquecida.",
            agentIds: allAgents.slice(0, 2).map((a) => a.id),
            enabledSources: ["livro_basico", "sobrevivendo_ao_horror", "homebrew"],
            optionalRules: [],
            membraneState: "Danificada",
            initiative: allAgents.slice(0, 2).map((a, idx) => {
              const vitals = getAgentEffectiveVitals(a);
              return {
                id: generateId("init"),
                type: "agent",
                refId: a.id,
                name: a.name,
                initiative: 18 - idx * 3,
                currentPv: a.status.pv.current,
                maxPv: vitals.maxPv,
              };
            }),
            activeTurnIndex: 0,
            round: 1,
            gmNotes:
              "• O bibliotecário Sr. Augusto esconde o diário no subsolo.\n• A membrana enfraquece próximo à Ala de Obras Raras.\n• Se os agentes tocarem o sino de cobre, 2 Esqueletos de Lodo emergem.",
            clues: [
              {
                id: "clue-1",
                title: "Página Rasgada em Latim",
                content: "Menciona a espiral que consome o tempo dos vivos.",
                revealed: true,
              },
              {
                id: "clue-2",
                title: "Registro da Câmera 03",
                content:
                  "Estática roxa exatamente às 03:13 antes do alarme disparar.",
                revealed: false,
              },
            ],
            createdAt: now,
            updatedAt: now,
          };
          set((state) => ({ campaigns: [demoCampaign, ...state.campaigns] }));
        }
        return get().agents;
      },

      addAgent: (agent) => {
        if (!get().activeScopeId) return false;
        set((state) => ({
          agents: [migrateAgentSkillList(agent), ...state.agents],
        }));
        return true;
      },

      updateAgent: (id, updater) =>
        set((state) => ({
          agents: state.agents.map((agent) =>
            agent.id === id
              ? { ...updater(agent), updatedAt: new Date().toISOString() }
              : agent
          ),
        })),

      duplicateAgent: (id) => {
        if (!get().activeScopeId) return null;
        const original = get().agents.find((a) => a.id === id);
        if (!original) return null;
        const now = new Date().toISOString();
        const copy: Agent = {
          ...JSON.parse(JSON.stringify(original)),
          id: generateId("agent"),
          name: `${original.name} (Cópia)`,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ agents: [copy, ...state.agents] }));
        return copy;
      },

      deleteAgent: (id) =>
        set((state) => ({
          agents: state.agents.filter((a) => a.id !== id),
          campaigns: state.campaigns.map((c) => ({
            ...c,
            agentIds: c.agentIds.filter((aid) => aid !== id),
          })),
        })),

      importAgent: (rawAgent) => {
        if (!get().activeScopeId) return null;
        const now = new Date().toISOString();
        const exists = get().agents.some((a) => a.id === rawAgent.id);
        const imported: Agent = migrateAgentSkillList({
          ...rawAgent,
          id: exists ? generateId("agent") : rawAgent.id || generateId("agent"),
          updatedAt: now,
          createdAt: rawAgent.createdAt || now,
        });
        set((state) => ({ agents: [imported, ...state.agents] }));
        return imported;
      },

      addCampaign: (campaignInput) => {
        if (!get().activeScopeId) return null;
        const now = new Date().toISOString();
        const created: Campaign = {
          enabledSources: ["livro_basico", "sobrevivendo_ao_horror", "homebrew"],
          optionalRules: [],
          membraneState: "Estável",
          ...campaignInput,
          id: generateId("camp"),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ campaigns: [created, ...state.campaigns] }));
        return created;
      },

      updateCampaign: (id, updater) =>
        set((state) => ({
          campaigns: state.campaigns.map((c) =>
            c.id === id
              ? { ...updater(c), updatedAt: new Date().toISOString() }
              : c
          ),
        })),

      deleteCampaign: (id) =>
        set((state) => ({
          campaigns: state.campaigns.filter((c) => c.id !== id),
        })),

      sendThreatToCampaignInitiative: (campaignId, threat, initiativeValue) => {
        const entry: InitiativeEntry = {
          id: generateId("init"),
          type: "threat",
          refId: threat.id,
          name: threat.name,
          initiative: initiativeValue,
          currentPv: threat.pv,
          maxPv: threat.pv,
          defense: threat.defense,
          element: threat.element,
        };
        set((state) => ({
          campaigns: state.campaigns.map((c) => {
            if (c.id !== campaignId) return c;
            const nextList = [...c.initiative, entry].sort(
              (a, b) => b.initiative - a.initiative
            );
            return {
              ...c,
              initiative: nextList,
              updatedAt: new Date().toISOString(),
            };
          }),
        }));
      },

      addThreat: (threat) =>
        set((state) => ({ threats: [threat, ...state.threats] })),

      updateThreat: (id, updater) =>
        set((state) => ({
          threats: state.threats.map((t) => (t.id === id ? updater(t) : t)),
        })),

      deleteThreat: (id) =>
        set((state) => ({
          threats: state.threats.filter((t) => t.id !== id),
        })),

      toggleThreatEnigmaResolved: (id) =>
        set((state) => ({
          threats: state.threats.map((t) =>
            t.id === id ? { ...t, enigmaResolved: !t.enigmaResolved } : t
          ),
        })),

      addHomebrewWeapon: (item) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            weapons: [item, ...state.homebrew.weapons],
          },
        })),
      updateHomebrewWeapon: (item) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            weapons: state.homebrew.weapons.map((w) =>
              w.id === item.id ? item : w
            ),
          },
        })),
      deleteHomebrewWeapon: (id) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            weapons: state.homebrew.weapons.filter((w) => w.id !== id),
          },
        })),

      addHomebrewItem: (item) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            items: [item, ...state.homebrew.items],
          },
        })),
      updateHomebrewItem: (item) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            items: state.homebrew.items.map((i) =>
              i.id === item.id ? item : i
            ),
          },
        })),
      deleteHomebrewItem: (id) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            items: state.homebrew.items.filter((i) => i.id !== id),
          },
        })),

      addHomebrewRitual: (ritual) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            rituals: [ritual, ...state.homebrew.rituals],
          },
        })),
      updateHomebrewRitual: (ritual) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            rituals: state.homebrew.rituals.map((r) =>
              r.id === ritual.id ? ritual : r
            ),
          },
        })),
      deleteHomebrewRitual: (id) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            rituals: state.homebrew.rituals.filter((r) => r.id !== id),
          },
        })),

      addHomebrewAbility: (ability) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            abilities: [ability, ...state.homebrew.abilities],
          },
        })),
      updateHomebrewAbility: (ability) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            abilities: state.homebrew.abilities.map((a) =>
              a.id === ability.id ? ability : a
            ),
          },
        })),
      deleteHomebrewAbility: (id) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            abilities: state.homebrew.abilities.filter((a) => a.id !== id),
          },
        })),

      addHomebrewOrigin: (origin) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            origins: [origin, ...state.homebrew.origins],
          },
        })),
      updateHomebrewOrigin: (origin) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            origins: state.homebrew.origins.map((o) =>
              o.id === origin.id ? origin : o
            ),
          },
        })),
      deleteHomebrewOrigin: (id) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            origins: state.homebrew.origins.filter((o) => o.id !== id),
          },
        })),

      addHomebrewTrail: (trail) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            trails: [trail, ...(state.homebrew.trails ?? [])],
          },
        })),
      updateHomebrewTrail: (trail) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            trails: (state.homebrew.trails ?? []).map((t) =>
              t.id === trail.id ? trail : t
            ),
          },
        })),
      deleteHomebrewTrail: (id) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            trails: (state.homebrew.trails ?? []).filter((t) => t.id !== id),
          },
        })),

      addHomebrewPower: (power) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            powers: [power, ...(state.homebrew.powers ?? [])],
          },
        })),
      updateHomebrewPower: (power) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            powers: (state.homebrew.powers ?? []).map((p) =>
              p.id === power.id ? power : p
            ),
          },
        })),
      deleteHomebrewPower: (id) =>
        set((state) => ({
          homebrew: {
            ...state.homebrew,
            powers: (state.homebrew.powers ?? []).filter((p) => p.id !== id),
          },
        })),

      importHomebrewPackage: (pkg) =>
        set((state) => {
          const mergeById = <T extends { id: string }>(
            existing: T[] = [],
            incoming: T[] = []
          ) => {
            const seen = new Set(existing.map((e) => e.id));
            return [...incoming.filter((i) => !seen.has(i.id)), ...existing];
          };
          return {
            homebrew: {
              ...state.homebrew,
              weapons: mergeById(state.homebrew.weapons, pkg.weapons),
              items: mergeById(state.homebrew.items, pkg.items),
              rituals: mergeById(state.homebrew.rituals, pkg.rituals),
              abilities: mergeById(state.homebrew.abilities, pkg.abilities),
              origins: mergeById(state.homebrew.origins, pkg.origins),
              trails: mergeById(state.homebrew.trails, pkg.trails),
              powers: mergeById(state.homebrew.powers, pkg.powers),
              modifications: mergeById(
                state.homebrew.modifications,
                pkg.modifications
              ),
              curses: mergeById(state.homebrew.curses, pkg.curses),
            },
            threats: pkg.threats
              ? mergeById(state.threats, pkg.threats)
              : state.threats,
          };
        }),

      addHandout: (docInput) => {
        const now = new Date().toISOString();
        const created: HandoutDocument = {
          ...docInput,
          id: generateId("doc"),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ handouts: [created, ...state.handouts] }));
        return created;
      },

      updateHandout: (id, updater) =>
        set((state) => ({
          handouts: state.handouts.map((h) =>
            h.id === id
              ? { ...updater(h), updatedAt: new Date().toISOString() }
              : h
          ),
        })),

      deleteHandout: (id) =>
        set((state) => ({
          handouts: state.handouts.filter((h) => h.id !== id),
        })),

      getBackupSnapshot: () => {
        const s = get();
        return {
          version: 3,
          exportedAt: new Date().toISOString(),
          agents: s.agents,
          campaigns: s.campaigns,
          threats: s.threats,
          homebrew: s.homebrew,
          handouts: s.handouts,
          rollHistory: s.rollHistory,
        };
      },

      restoreBackup: (backup) =>
        set({
          agents: (backup.agents ?? []).map(migrateAgentSkillList),
          campaigns: backup.campaigns ?? [],
          threats:
            backup.threats && backup.threats.length > 0
              ? backup.threats
              : BASE_THREATS,
          homebrew: {
            ...DEFAULT_HOMEBREW,
            ...(backup.homebrew ?? {}),
          },
          handouts: backup.handouts ?? [],
          rollHistory: backup.rollHistory ?? [],
        }),
}));

// Persiste automaticamente apenas no namespace do usuário atual (ou visitante),
// com debounce e gravação seletiva por fatia para nunca travar a UI com JSON.stringify por tecla.
if (typeof window !== "undefined") {
  let persistTimer: number | null = null;
  let dirtyScopeId: string | null = null;
  const dirty = {
    agents: false,
    campaigns: false,
    homebrew: false,
    meta: false,
  };

  const flushDirtyStorage = () => {
    if (persistTimer !== null) {
      window.clearTimeout(persistTimer);
      persistTimer = null;
    }
    if (!dirty.agents && !dirty.campaigns && !dirty.homebrew && !dirty.meta) {
      return;
    }
    const state = useAppStore.getState();
    if (!state.storageHydrated) return;

    writeScopedStorageSlices(dirtyScopeId, {
      ...(dirty.agents ? { agents: state.agents } : {}),
      ...(dirty.campaigns ? { campaigns: state.campaigns } : {}),
      ...(dirty.homebrew ? { homebrew: state.homebrew } : {}),
      ...(dirty.meta
        ? {
            meta: {
              threats: state.threats,
              handouts: state.handouts,
              rollHistory: state.rollHistory,
            },
          }
        : {}),
    });

    dirty.agents = false;
    dirty.campaigns = false;
    dirty.homebrew = false;
    dirty.meta = false;
  };

  window.addEventListener("pagehide", flushDirtyStorage);
  window.addEventListener("beforeunload", flushDirtyStorage);

  useAppStore.subscribe((state, prevState) => {
    if (!state.storageHydrated) return;

    const scopeChanged = state.activeScopeId !== prevState.activeScopeId;
    if (scopeChanged) {
      // Descarta pendências de escopo anterior para evitar vazamento entre contas
      if (persistTimer !== null) {
        window.clearTimeout(persistTimer);
        persistTimer = null;
      }
      dirtyScopeId = state.activeScopeId;
      dirty.agents = true;
      dirty.campaigns = true;
      dirty.homebrew = true;
      dirty.meta = true;
      flushDirtyStorage();
      return;
    }

    if (state.agents !== prevState.agents) dirty.agents = true;
    if (state.campaigns !== prevState.campaigns) dirty.campaigns = true;
    if (state.homebrew !== prevState.homebrew) dirty.homebrew = true;
    if (
      state.threats !== prevState.threats ||
      state.handouts !== prevState.handouts ||
      state.rollHistory !== prevState.rollHistory
    ) {
      dirty.meta = true;
    }

    if (!dirty.agents && !dirty.campaigns && !dirty.homebrew && !dirty.meta) {
      return;
    }

    dirtyScopeId = state.activeScopeId;
    if (persistTimer !== null) window.clearTimeout(persistTimer);
    persistTimer = window.setTimeout(flushDirtyStorage, 450);
  });
}
