import type {
  Agent,
  AppBackupData,
  Campaign,
  HandoutDocument,
  HomebrewState,
  RollRecord,
  Threat,
} from "@/types/ordem";

export const STORAGE_KEY = "cris_ordem_paranormal_v1";

/**
 * Decoupled persistence repository abstraction.
 */
export interface StorageAdapter {
  getItem: (name: string) => string | null;
  setItem: (name: string, value: string) => void;
  removeItem: (name: string) => void;
}

export const localStorageRepository: StorageAdapter = {
  getItem: (name) => {
    if (typeof window === "undefined") return null;
    try {
      return window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // ignore quota errors gracefully
    }
  },
  removeItem: (name) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      // ignore
    }
  },
};

export interface ScopedStorageKeys {
  agents: string;
  campaigns: string;
  homebrew: string;
  meta: string;
}

export interface ScopedPersistedData {
  agents: Agent[];
  campaigns: Campaign[];
  homebrew: Partial<HomebrewState>;
  threats?: Threat[];
  handouts: HandoutDocument[];
  rollHistory: RollRecord[];
}

export function getScopedStorageKeys(userId: string | null): ScopedStorageKeys {
  const prefix = userId ? `vera_user_${userId}` : "vera_guest";
  return {
    agents: `${prefix}_agents`,
    campaigns: `${prefix}_campaigns`,
    homebrew: `${prefix}_homebrew`,
    meta: `${prefix}_meta`,
  };
}

function safeParseJson<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Migra uma única vez os dados legados de `cris_ordem_paranormal_v1` para
 * o namespace de visitante (`vera_guest_*`), sem nunca contaminar contas logadas.
 */
function migrateLegacyGuestStorageIfNeeded() {
  if (typeof window === "undefined") return;
  const guestKeys = getScopedStorageKeys(null);
  const alreadyMigrated =
    localStorageRepository.getItem(guestKeys.agents) !== null ||
    localStorageRepository.getItem(guestKeys.campaigns) !== null ||
    localStorageRepository.getItem(guestKeys.homebrew) !== null;
  if (alreadyMigrated) return;

  const legacyRaw = localStorageRepository.getItem(STORAGE_KEY);
  if (!legacyRaw) return;

  const parsed = safeParseJson<{ state?: Partial<ScopedPersistedData> } | null>(
    legacyRaw,
    null
  );
  const state = parsed?.state;
  if (!state) return;

  localStorageRepository.setItem(
    guestKeys.agents,
    JSON.stringify(Array.isArray(state.agents) ? state.agents : [])
  );
  localStorageRepository.setItem(
    guestKeys.campaigns,
    JSON.stringify(Array.isArray(state.campaigns) ? state.campaigns : [])
  );
  localStorageRepository.setItem(
    guestKeys.homebrew,
    JSON.stringify(state.homebrew ?? {})
  );
  localStorageRepository.setItem(
    guestKeys.meta,
    JSON.stringify({
      threats: state.threats,
      handouts: Array.isArray(state.handouts) ? state.handouts : [],
      rollHistory: Array.isArray(state.rollHistory) ? state.rollHistory : [],
    })
  );
}

export function readScopedStorage(userId: string | null): ScopedPersistedData {
  if (typeof window === "undefined") {
    return {
      agents: [],
      campaigns: [],
      homebrew: {},
      handouts: [],
      rollHistory: [],
    };
  }

  if (userId === null) {
    migrateLegacyGuestStorageIfNeeded();
  }

  const keys = getScopedStorageKeys(userId);
  const agents = safeParseJson<Agent[]>(
    localStorageRepository.getItem(keys.agents),
    []
  );
  const campaigns = safeParseJson<Campaign[]>(
    localStorageRepository.getItem(keys.campaigns),
    []
  );
  const homebrew = safeParseJson<Partial<HomebrewState>>(
    localStorageRepository.getItem(keys.homebrew),
    {}
  );
  const meta = safeParseJson<{
    threats?: Threat[];
    handouts?: HandoutDocument[];
    rollHistory?: RollRecord[];
  }>(localStorageRepository.getItem(keys.meta), {});

  return {
    agents: Array.isArray(agents) ? agents : [],
    campaigns: Array.isArray(campaigns) ? campaigns : [],
    homebrew: homebrew && typeof homebrew === "object" ? homebrew : {},
    threats: Array.isArray(meta.threats) ? meta.threats : undefined,
    handouts: Array.isArray(meta.handouts) ? meta.handouts : [],
    rollHistory: Array.isArray(meta.rollHistory) ? meta.rollHistory : [],
  };
}

export function writeScopedStorageSlices(
  userId: string | null,
  slices: Partial<ScopedPersistedData> & {
    meta?: {
      threats?: Threat[];
      handouts: HandoutDocument[];
      rollHistory: RollRecord[];
    };
  }
): void {
  if (typeof window === "undefined") return;
  const keys = getScopedStorageKeys(userId);
  if (slices.agents !== undefined) {
    localStorageRepository.setItem(keys.agents, JSON.stringify(slices.agents));
  }
  if (slices.campaigns !== undefined) {
    localStorageRepository.setItem(
      keys.campaigns,
      JSON.stringify(slices.campaigns)
    );
  }
  if (slices.homebrew !== undefined) {
    localStorageRepository.setItem(
      keys.homebrew,
      JSON.stringify(slices.homebrew)
    );
  }
  if (slices.meta !== undefined) {
    localStorageRepository.setItem(keys.meta, JSON.stringify(slices.meta));
  }
}

export function writeScopedStorage(
  userId: string | null,
  data: ScopedPersistedData
): void {
  writeScopedStorageSlices(userId, {
    agents: data.agents,
    campaigns: data.campaigns,
    homebrew: data.homebrew,
    meta: {
      threats: data.threats,
      handouts: data.handouts,
      rollHistory: data.rollHistory,
    },
  });
}

export function clearGuestScopedStorage(): void {
  if (typeof window === "undefined") return;
  const keys = getScopedStorageKeys(null);
  localStorageRepository.setItem(keys.agents, "[]");
  localStorageRepository.setItem(keys.campaigns, "[]");
  localStorageRepository.setItem(keys.homebrew, "{}");
  localStorageRepository.setItem(
    keys.meta,
    JSON.stringify({ handouts: [], rollHistory: [] })
  );
}

export function triggerJsonDownload(filename: string, data: unknown) {
  if (typeof window === "undefined") return;
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportAgentToJson(agent: Agent) {
  const safeName = agent.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-|-$/g, "");
  triggerJsonDownload(`agente-${safeName || agent.id}.json`, {
    kind: "cris-agent",
    version: 1,
    exportedAt: new Date().toISOString(),
    agent,
  });
}

export function exportFullBackupToJson(backup: AppBackupData) {
  const dateStr = new Date().toISOString().slice(0, 10);
  triggerJsonDownload(`cris-backup-completo-${dateStr}.json`, backup);
}

export function parseImportedAgent(rawJson: string): Agent {
  const parsed = JSON.parse(rawJson);
  const candidate = parsed?.kind === "cris-agent" ? parsed.agent : parsed;
  if (
    !candidate ||
    typeof candidate !== "object" ||
    typeof candidate.name !== "string" ||
    !candidate.attributes ||
    !candidate.skills
  ) {
    throw new Error("Arquivo JSON inválido para ficha de agente.");
  }
  return candidate as Agent;
}

export function parseImportedBackup(rawJson: string): AppBackupData {
  const parsed = JSON.parse(rawJson);
  if (
    !parsed ||
    typeof parsed !== "object" ||
    !Array.isArray(parsed.agents) ||
    !Array.isArray(parsed.campaigns)
  ) {
    throw new Error("Arquivo JSON de backup completo inválido.");
  }
  return parsed as AppBackupData;
}
