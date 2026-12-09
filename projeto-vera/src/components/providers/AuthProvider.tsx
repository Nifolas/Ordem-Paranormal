"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import type { Agent, Campaign } from "@/types/ordem";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  buildAgentStubFromSummary,
  buildCampaignStubFromSummary,
  deleteAgentRecord,
  deleteCampaignRecord,
  deleteHomebrewRecord,
  fetchAgentSummaries,
  fetchCampaignSummaries,
  fetchFullAgentById,
  fetchFullCampaignById,
  fetchUserHomebrews,
  flattenHomebrewState,
  upsertAgentRecord,
  upsertCampaignRecord,
  upsertHomebrewRecord,
  type FlatHomebrewRecord,
} from "@/lib/supabase/cloud-sync";
import {
  clearGuestScopedStorage,
  readScopedStorage,
} from "@/services/storage";
import {
  removeUserProfileAvatarAssets,
  uploadUserProfileAvatar,
} from "@/lib/supabase/storage-upload";
import { useAppStore } from "@/store/useAppStore";
import { isFullAgent, resolveAgentMerge, toEpoch } from "@/lib/supabase/cloud-merge";

export type SyncStatus = "cloud" | "local" | "syncing" | "error";

export interface PendingGuestImport {
  agentCount: number;
  campaignCount: number;
}

const SYNC_DEBOUNCE_MS = 1200;

interface AuthContextValue {
  user: User | null;
  username: string;
  avatarUrl: string | null;
  loading: boolean;
  supabaseConfigured: boolean;
  syncStatus: SyncStatus;
  lastSyncedAt: Date | null;
  pendingGuestImport: PendingGuestImport | null;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (
    username: string,
    email: string,
    password: string,
    redirectPath?: string
  ) => Promise<{ error: string | null; needsEmailConfirmation?: boolean }>;
  signOut: () => Promise<void>;
  updateDisplayName: (newName: string) => Promise<{ error: string | null }>;
  updateAvatar: (file: File) => Promise<{ error: string | null }>;
  removeAvatar: () => Promise<{ error: string | null }>;
  importGuestData: () => void;
  dismissGuestImport: () => void;
  /** Carrega sob demanda o JSONB completo de um agente (com cache em memória na sessão). */
  ensureAgentLoaded: (agentId: string) => Promise<boolean>;
  /** Carrega sob demanda o JSONB completo de uma campanha (com cache em memória na sessão). */
  ensureCampaignLoaded: (campaignId: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function translateAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) {
    return "E-mail ou senha incorretos.";
  }
  if (m.includes("email not confirmed")) {
    return "Confirme seu e-mail antes de entrar (verifique sua caixa de entrada).";
  }
  if (
    m.includes("user already registered") ||
    m.includes("already been registered")
  ) {
    return "Este e-mail já está cadastrado. Tente entrar ou usar outro e-mail.";
  }
  if (m.includes("password should be at least")) {
    return "A senha deve ter pelo menos 6 caracteres.";
  }
  if (m.includes("invalid email") || m.includes("unable to validate email")) {
    return "Informe um endereço de e-mail válido.";
  }
  if (m.includes("rate limit") || m.includes("too many requests")) {
    return "Muitas tentativas em sequência. Aguarde alguns instantes e tente novamente.";
  }
  return message || "Não foi possível concluir a autenticação.";
}

function deriveUsername(user: User | null): string {
  const metaName =
    (user?.user_metadata?.username as string | undefined) ||
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined);
  if (metaName?.trim()) return metaName.trim();
  if (user?.email) return user.email.split("@")[0];
  return "Agente";
}

function getAvatarCacheKey(userId: string): string {
  return `vera_avatar_${userId}`;
}

function readCachedAvatar(userId: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(getAvatarCacheKey(userId));
    return raw && raw.trim().length > 0 ? raw : null;
  } catch {
    return null;
  }
}

function writeCachedAvatar(userId: string, url: string | null): void {
  if (typeof window === "undefined") return;
  try {
    const key = getAvatarCacheKey(userId);
    if (url && url.trim().length > 0) {
      window.localStorage.setItem(key, url);
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignore quota errors
  }
}

function deriveAvatarUrl(user: User | null): string | null {
  if (!user) return null;
  const metaUrl =
    (user.user_metadata?.avatar_url as string | undefined) ||
    (user.user_metadata?.picture as string | undefined);
  if (metaUrl && metaUrl.trim().length > 0) return metaUrl.trim();
  return readCachedAvatar(user.id);
}

function isFullAgentCached(agent: Agent): boolean {
  return isFullAgent(agent);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabaseConfigured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState<string>("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [syncStatus, setSyncStatusState] = useState<SyncStatus>(
    supabaseConfigured ? "cloud" : "local"
  );
  const syncStatusRef = useRef<SyncStatus>(
    supabaseConfigured ? "cloud" : "local"
  );
  const setSyncStatus = useCallback((next: SyncStatus) => {
    if (syncStatusRef.current === next) return;
    syncStatusRef.current = next;
    setSyncStatusState(next);
  }, []);
  const [pendingGuestImport, setPendingGuestImport] =
    useState<PendingGuestImport | null>(null);

  const activeUserIdRef = useRef<string | null>(null);
  const suppressAutoSyncRef = useRef<boolean>(false);
  const hydratedAgentIdsRef = useRef<Set<string>>(new Set());
  const hydratedCampaignIdsRef = useRef<Set<string>>(new Set());
  const inFlightAgentLoadsRef = useRef<Map<string, Promise<boolean>>>(new Map());

  // Timers de debounce independentes por ID (evita re-enviar tudo ao editar 1 ficha)
  const agentTimersRef = useRef<Map<string, number>>(new Map());
  const campaignTimersRef = useRef<Map<string, number>>(new Map());
  const homebrewTimersRef = useRef<Map<string, number>>(new Map());
  const inFlightOpsRef = useRef<number>(0);

  const clearAllPendingTimers = useCallback(() => {
    for (const t of agentTimersRef.current.values()) window.clearTimeout(t);
    for (const t of campaignTimersRef.current.values()) window.clearTimeout(t);
    for (const t of homebrewTimersRef.current.values()) window.clearTimeout(t);
    agentTimersRef.current.clear();
    campaignTimersRef.current.clear();
    homebrewTimersRef.current.clear();
  }, []);

  const runCloudWrite = useCallback(
    async (userId: string, task: () => Promise<boolean>) => {
      inFlightOpsRef.current += 1;
      setSyncStatus("syncing");
      const ok = await task();
      inFlightOpsRef.current = Math.max(0, inFlightOpsRef.current - 1);
      if (activeUserIdRef.current !== userId) return;
      if (!ok) {
        setSyncStatus("error");
      } else if (inFlightOpsRef.current === 0) {
        setSyncStatus("cloud");
        setLastSyncedAt(new Date());
      }
    },
    []
  );

  const scheduleAgentUpsert = useCallback(
    (userId: string, agentId: string) => {
      const prevTimer = agentTimersRef.current.get(agentId);
      if (prevTimer !== undefined) window.clearTimeout(prevTimer);

      setSyncStatus("syncing");
      const timer = window.setTimeout(() => {
        agentTimersRef.current.delete(agentId);
        if (activeUserIdRef.current !== userId) return;
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return;
        const latest = useAppStore
          .getState()
          .agents.find((a) => a.id === agentId);
        if (!latest || !isFullAgentCached(latest)) return;

        void runCloudWrite(userId, async () => {
          const { data: sessionData } = await supabase.auth.getSession();
          const activeUid = sessionData.session?.user?.id;
          if (!activeUid || activeUid !== userId) return false;

          const res = await upsertAgentRecord(supabase, activeUid, latest);
          // Se converteu Base64 -> URL do bucket vera-assets, atualiza o avatar em memória sem loop
          if (
            res.ok &&
            res.avatarUrl &&
            latest.avatar?.startsWith("data:image/")
          ) {
            suppressAutoSyncRef.current = true;
            useAppStore
              .getState()
              .updateAgent(agentId, (prev) => ({ ...prev, avatar: res.avatarUrl! }));
            suppressAutoSyncRef.current = false;
          }
          return res.ok;
        });
      }, SYNC_DEBOUNCE_MS);

      agentTimersRef.current.set(agentId, timer);
    },
    [runCloudWrite]
  );

  const scheduleCampaignUpsert = useCallback(
    (userId: string, campaignId: string) => {
      const prevTimer = campaignTimersRef.current.get(campaignId);
      if (prevTimer !== undefined) window.clearTimeout(prevTimer);

      setSyncStatus("syncing");
      const timer = window.setTimeout(() => {
        campaignTimersRef.current.delete(campaignId);
        if (activeUserIdRef.current !== userId) return;
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return;
        const latest = useAppStore
          .getState()
          .campaigns.find((c) => c.id === campaignId);
        if (!latest) return;

        void runCloudWrite(userId, async () => {
          const { data: sessionData } = await supabase.auth.getSession();
          const activeUid = sessionData.session?.user?.id;
          if (!activeUid || activeUid !== userId) return false;
          return upsertCampaignRecord(supabase, activeUid, latest);
        });
      }, SYNC_DEBOUNCE_MS);

      campaignTimersRef.current.set(campaignId, timer);
    },
    [runCloudWrite]
  );

  const scheduleHomebrewUpsert = useCallback(
    (userId: string, record: FlatHomebrewRecord) => {
      const prevTimer = homebrewTimersRef.current.get(record.id);
      if (prevTimer !== undefined) window.clearTimeout(prevTimer);

      setSyncStatus("syncing");
      const timer = window.setTimeout(() => {
        homebrewTimersRef.current.delete(record.id);
        if (activeUserIdRef.current !== userId) return;
        const supabase = createSupabaseBrowserClient();
        if (!supabase) return;
        void runCloudWrite(userId, async () => {
          const { data: sessionData } = await supabase.auth.getSession();
          const activeUid = sessionData.session?.user?.id;
          if (!activeUid || activeUid !== userId) return false;
          return upsertHomebrewRecord(supabase, activeUid, record);
        });
      }, SYNC_DEBOUNCE_MS);

      homebrewTimersRef.current.set(record.id, timer);
    },
    [runCloudWrite]
  );

  const hydrateForUser = useCallback(
    async (nextUser: User | null) => {
      clearAllPendingTimers();
      const store = useAppStore.getState();

      if (!nextUser) {
        activeUserIdRef.current = null;
        hydratedAgentIdsRef.current = new Set();
        hydratedCampaignIdsRef.current = new Set();
        setUser(null);
        setUsername("");
        setAvatarUrl(null);
        setLastSyncedAt(null);
        setPendingGuestImport(null);
        setSyncStatus("local");
        suppressAutoSyncRef.current = true;
        store.switchStorageScope(null);
        suppressAutoSyncRef.current = false;
        setLoading(false);
        return;
      }

      if (activeUserIdRef.current !== nextUser.id) {
        store.clearSessionMemory();
      }

      activeUserIdRef.current = nextUser.id;
      hydratedAgentIdsRef.current = new Set();
      hydratedCampaignIdsRef.current = new Set();
      inFlightAgentLoadsRef.current.clear();
      setUser(nextUser);
      setUsername(deriveUsername(nextUser));
      const initialAvatar = deriveAvatarUrl(nextUser);
      setAvatarUrl(initialAvatar);

      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        suppressAutoSyncRef.current = true;
        store.switchStorageScope(nextUser.id);
        suppressAutoSyncRef.current = false;
        setSyncStatus("local");
        setLoading(false);
        return;
      }

      // Stale-While-Revalidate (0ms): hidrata imediatamente do cache local do usuário
      // para nunca bloquear `/agente/[id]` ou `/agentes` esperando todas as listas da nuvem.
      const initialLocalCache = readScopedStorage(nextUser.id);
      suppressAutoSyncRef.current = true;
      store.switchStorageScope(nextUser.id);
      suppressAutoSyncRef.current = false;
      if (
        initialLocalCache.agents.length > 0 ||
        initialLocalCache.campaigns.length > 0
      ) {
        setLoading(false);
      }

      setSyncStatus("syncing");
      // Busca parcial leve nas listagens (sem baixar jsonb `data` de agentes/campanhas)
      const [agentSummaries, campaignSummaries, cloudHomebrews] =
        await Promise.all([
          fetchAgentSummaries(supabase, nextUser.id),
          fetchCampaignSummaries(supabase, nextUser.id),
          fetchUserHomebrews(supabase, nextUser.id),
        ]);

      if (activeUserIdRef.current !== nextUser.id) return;

      // Combina o cache local com o estado em memória atual (preserva fichas recém-baixadas
      // via ensureAgentLoaded paralelo ou editadas durante o carregamento das listas)
      const localCache = readScopedStorage(nextUser.id);
      const memoryAgents = useAppStore.getState().agents;
      const memoryCamps = useAppStore.getState().campaigns;
      const localAgentsById = new Map<string, Agent>(
        localCache.agents.map((a) => [a.id, a])
      );
      for (const mem of memoryAgents) {
        const prev = localAgentsById.get(mem.id);
        if (
          isFullAgentCached(mem) &&
          (!prev ||
            !isFullAgentCached(prev) ||
            toEpoch(mem.updatedAt) >= toEpoch(prev.updatedAt))
        ) {
          localAgentsById.set(mem.id, mem);
        }
      }

      const localCampsById = new Map<string, Campaign>(
        localCache.campaigns.map((c) => [c.id, c])
      );
      for (const mem of memoryCamps) {
        const prev = localCampsById.get(mem.id);
        if (!prev || toEpoch(mem.updatedAt) >= toEpoch(prev.updatedAt)) {
          localCampsById.set(mem.id, mem);
        }
      }

      const agentIdsToPush: string[] = [];
      const mergedAgents: Agent[] | null =
        agentSummaries !== null
          ? agentSummaries.map((row) => {
              const cached = localAgentsById.get(row.id);
              const decision = resolveAgentMerge(row.updated_at, cached);
              if (cached && decision.source === "local") {
                if (decision.needsPush) agentIdsToPush.push(row.id);
                hydratedAgentIdsRef.current.add(row.id);
                // Cache local >= nuvem: o local manda (nunca sobrescrever nex/nome com valor antigo da nuvem)
                return {
                  ...cached,
                  avatar: cached.avatar || row.avatar_url || "",
                };
              }
              return buildAgentStubFromSummary(row);
            })
          : null;

      const mergedCampaigns: Campaign[] | null =
        campaignSummaries !== null
          ? campaignSummaries.map((row) => {
              const cached = localCampsById.get(row.id);
              if (
                cached &&
                (!row.updated_at ||
                  !cached.updatedAt ||
                  toEpoch(cached.updatedAt) >= toEpoch(row.updated_at))
              ) {
                hydratedCampaignIdsRef.current.add(row.id);
                return cached;
              }
              return buildCampaignStubFromSummary(row);
            })
          : null;

      suppressAutoSyncRef.current = true;
      store.switchStorageScope(nextUser.id, {
        agents: mergedAgents,
        campaigns: mergedCampaigns,
        homebrew: cloudHomebrews,
      });
      suppressAutoSyncRef.current = false;

      // Cache local mais novo que a nuvem (reload dentro do debounce, escrita que
      // falhou antes) ou ficha local inexistente na nuvem: reenvia em background.
      if (agentSummaries !== null) {
        const cloudIds = new Set(agentSummaries.map((r) => r.id));
        for (const a of useAppStore.getState().agents) {
          if (!cloudIds.has(a.id) && isFullAgentCached(a)) {
            agentIdsToPush.push(a.id);
          }
        }
        for (const id of new Set(agentIdsToPush)) {
          scheduleAgentUpsert(nextUser.id, id);
        }
      }

      // Detecta dados locais de visitante para oferecer importação segura sem duplicatas
      const guestData = readScopedStorage(null);
      const currentState = useAppStore.getState();
      const existingAgentIds = new Set(currentState.agents.map((a) => a.id));
      const existingCampIds = new Set(currentState.campaigns.map((c) => c.id));
      const newGuestAgents = guestData.agents.filter(
        (a) => !existingAgentIds.has(a.id)
      ).length;
      const newGuestCamps = guestData.campaigns.filter(
        (c) => !existingCampIds.has(c.id)
      ).length;

      if (newGuestAgents > 0 || newGuestCamps > 0) {
        setPendingGuestImport({
          agentCount: newGuestAgents,
          campaignCount: newGuestCamps,
        });
      } else {
        setPendingGuestImport(null);
      }

      const allCloudReadsFailed =
        agentSummaries === null &&
        campaignSummaries === null &&
        cloudHomebrews === null;

      setSyncStatus(allCloudReadsFailed ? "error" : "cloud");
      if (!allCloudReadsFailed) {
        setLastSyncedAt(new Date());
      }
      setLoading(false);
    },
    [clearAllPendingTimers, scheduleAgentUpsert]
  );

  // Sessão inicial e listener do Supabase Auth
  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      suppressAutoSyncRef.current = true;
      useAppStore.getState().switchStorageScope(null);
      suppressAutoSyncRef.current = false;
      setSyncStatus("local");
      setLoading(false);
      return;
    }

    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        void hydrateForUser(data.session?.user ?? null);
      })
      .catch(() => {
        if (!active) return;
        void hydrateForUser(null);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const nextUser = session?.user ?? null;
      if (nextUser?.id === activeUserIdRef.current && nextUser !== null) {
        setUser(nextUser);
        return;
      }
      void hydrateForUser(nextUser);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [hydrateForUser]);

  // Diff por registro: debounce de 1.800ms para upserts + delete imediato no Supabase
  useEffect(() => {
    if (!user || !supabaseConfigured) return;

    const unsubscribe = useAppStore.subscribe((state, prevState) => {
      if (suppressAutoSyncRef.current) return;
      if (state.activeScopeId !== user.id) return;

      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;

      // 1) Agentes (upsert debounced por ID; delete imediato)
      if (state.agents !== prevState.agents) {
        const prevById = new Map(prevState.agents.map((a) => [a.id, a]));
        const nextById = new Map(state.agents.map((a) => [a.id, a]));

        for (const [id, agent] of nextById) {
          const prev = prevById.get(id);
          if (prev !== agent && isFullAgentCached(agent)) {
            hydratedAgentIdsRef.current.add(id);
            scheduleAgentUpsert(user.id, id);
          }
        }

        for (const id of prevById.keys()) {
          if (!nextById.has(id)) {
            const pending = agentTimersRef.current.get(id);
            if (pending !== undefined) {
              window.clearTimeout(pending);
              agentTimersRef.current.delete(id);
            }
            hydratedAgentIdsRef.current.delete(id);
            void runCloudWrite(user.id, () =>
              deleteAgentRecord(supabase, user.id, id)
            );
          }
        }
      }

      // 2) Campanhas (upsert debounced por ID; delete imediato)
      if (state.campaigns !== prevState.campaigns) {
        const prevById = new Map(prevState.campaigns.map((c) => [c.id, c]));
        const nextById = new Map(state.campaigns.map((c) => [c.id, c]));

        for (const [id, camp] of nextById) {
          const prev = prevById.get(id);
          if (prev !== camp) {
            hydratedCampaignIdsRef.current.add(id);
            scheduleCampaignUpsert(user.id, id);
          }
        }

        for (const id of prevById.keys()) {
          if (!nextById.has(id)) {
            const pending = campaignTimersRef.current.get(id);
            if (pending !== undefined) {
              window.clearTimeout(pending);
              campaignTimersRef.current.delete(id);
            }
            hydratedCampaignIdsRef.current.delete(id);
            void runCloudWrite(user.id, () =>
              deleteCampaignRecord(supabase, user.id, id)
            );
          }
        }
      }

      // 3) Homebrews (upsert debounced por ID; delete imediato)
      if (state.homebrew !== prevState.homebrew) {
        const prevFlat = new Map(
          flattenHomebrewState(prevState.homebrew).map((r) => [r.id, r])
        );
        const nextFlat = new Map(
          flattenHomebrewState(state.homebrew).map((r) => [r.id, r])
        );

        for (const [id, rec] of nextFlat) {
          const prev = prevFlat.get(id);
          if (!prev || prev.data !== rec.data) {
            scheduleHomebrewUpsert(user.id, rec);
          }
        }

        for (const id of prevFlat.keys()) {
          if (!nextFlat.has(id)) {
            const pending = homebrewTimersRef.current.get(id);
            if (pending !== undefined) {
              window.clearTimeout(pending);
              homebrewTimersRef.current.delete(id);
            }
            void runCloudWrite(user.id, () =>
              deleteHomebrewRecord(supabase, user.id, id)
            );
          }
        }
      }
    });

    // F5 / fechar aba dentro do debounce: dispara agora os upserts pendentes
    // (o cache local mais novo ainda é reenviado no próximo load como garantia).
    const flushPendingAgents = () => {
      const ids = Array.from(agentTimersRef.current.keys());
      if (ids.length === 0) return;
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      for (const id of ids) {
        const t = agentTimersRef.current.get(id);
        if (t !== undefined) window.clearTimeout(t);
        agentTimersRef.current.delete(id);
        const latest = useAppStore.getState().agents.find((a) => a.id === id);
        if (!latest || !isFullAgentCached(latest)) continue;
        void upsertAgentRecord(supabase, user.id, latest);
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flushPendingAgents();
    };
    window.addEventListener("pagehide", flushPendingAgents);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("pagehide", flushPendingAgents);
      document.removeEventListener("visibilitychange", onVisibility);
      unsubscribe();
      clearAllPendingTimers();
    };
  }, [
    user,
    supabaseConfigured,
    scheduleAgentUpsert,
    scheduleCampaignUpsert,
    scheduleHomebrewUpsert,
    runCloudWrite,
    clearAllPendingTimers,
  ]);

  const ensureAgentLoaded = useCallback(
    async (agentId: string): Promise<boolean> => {
      const store = useAppStore.getState();
      const existing = store.agents.find((a) => a.id === agentId);
      const uid = activeUserIdRef.current ?? user?.id ?? null;

      if (
        existing &&
        isFullAgentCached(existing) &&
        (!uid || hydratedAgentIdsRef.current.has(agentId))
      ) {
        return true;
      }

      if (!uid) return Boolean(existing && isFullAgentCached(existing));

      // Deduplica requisições simultâneas (ex.: prefetch no hover + clique imediato)
      const inflight = inFlightAgentLoadsRef.current.get(agentId);
      if (inflight) return inflight;

      const supabase = createSupabaseBrowserClient();
      if (!supabase) return Boolean(existing && isFullAgentCached(existing));

      const promise = (async () => {
        try {
          const timeoutPromise = new Promise<null>((resolve) =>
            window.setTimeout(() => resolve(null), 10000)
          );
          const full = await Promise.race([
            fetchFullAgentById(supabase, uid, agentId),
            timeoutPromise,
          ]);
          if (activeUserIdRef.current !== uid) return false;
          if (!full) {
            return Boolean(existing && isFullAgentCached(existing));
          }

          hydratedAgentIdsRef.current.add(agentId);
          suppressAutoSyncRef.current = true;
          useAppStore.getState().upsertHydratedAgent(full);
          suppressAutoSyncRef.current = false;
          return true;
        } finally {
          inFlightAgentLoadsRef.current.delete(agentId);
        }
      })();

      inFlightAgentLoadsRef.current.set(agentId, promise);
      return promise;
    },
    [user]
  );

  const ensureCampaignLoaded = useCallback(
    async (campaignId: string): Promise<boolean> => {
      const store = useAppStore.getState();
      const existing = store.campaigns.find((c) => c.id === campaignId);
      if (existing && (!user || hydratedCampaignIdsRef.current.has(campaignId))) {
        return true;
      }

      if (!user) return Boolean(existing);

      const supabase = createSupabaseBrowserClient();
      if (!supabase) return Boolean(existing);

      const full = await fetchFullCampaignById(supabase, user.id, campaignId);
      if (!full) return Boolean(existing);

      hydratedCampaignIdsRef.current.add(campaignId);
      suppressAutoSyncRef.current = true;
      useAppStore.getState().upsertHydratedCampaign(full);
      suppressAutoSyncRef.current = false;
      return true;
    },
    [user]
  );

  const signIn = useCallback(async (email: string, password: string) => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      return {
        error:
          "Autenticação na nuvem não configurada neste ambiente (.env.local).",
      };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      return { error: translateAuthError(error.message) };
    }
    return { error: null };
  }, []);

  const signUp = useCallback(
    async (
      displayName: string,
      email: string,
      password: string,
      redirectPath?: string
    ) => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        return {
          error:
            "Autenticação na nuvem não configurada neste ambiente (.env.local).",
        };
      }

      const cleanName = displayName.trim();
      const cleanEmail = email.trim();
      const safeNext =
        redirectPath &&
        redirectPath.startsWith("/") &&
        !redirectPath.startsWith("//")
          ? redirectPath
          : null;
      const redirectTo =
        typeof window !== "undefined"
          ? safeNext
            ? `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`
            : `${window.location.origin}/auth/callback`
          : undefined;

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo: redirectTo,
          data: {
            username: cleanName,
          },
        },
      });

      if (error) {
        return { error: translateAuthError(error.message) };
      }

      const needsEmailConfirmation = Boolean(data.user && !data.session);
      return { error: null, needsEmailConfirmation };
    },
    []
  );

  const signOut = useCallback(async () => {
    clearAllPendingTimers();

    activeUserIdRef.current = null;
    hydratedAgentIdsRef.current = new Set();
    hydratedCampaignIdsRef.current = new Set();
    setUser(null);
    setUsername("");
    setAvatarUrl(null);
    setLastSyncedAt(null);
    setPendingGuestImport(null);
    setSyncStatus("local");
    suppressAutoSyncRef.current = true;
    useAppStore.getState().clearSessionMemory();
    suppressAutoSyncRef.current = false;

    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Ignora falhas de rede no logout
      }
    }

    suppressAutoSyncRef.current = true;
    useAppStore.getState().switchStorageScope(null);
    suppressAutoSyncRef.current = false;
  }, [clearAllPendingTimers]);

  const updateDisplayName = useCallback(
    async (newName: string) => {
      const clean = newName.trim();
      if (clean.length < 2) {
        return { error: "Informe um nome com pelo menos 2 caracteres." };
      }
      if (!user) {
        return { error: "Nenhuma sessão ativa." };
      }
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        return { error: "Supabase não configurado." };
      }

      const { error } = await supabase.auth.updateUser({
        data: { username: clean },
      });
      if (error) {
        return { error: translateAuthError(error.message) };
      }

      setUsername(clean);
      return { error: null };
    },
    [user]
  );

  const updateAvatar = useCallback(
    async (file: File): Promise<{ error: string | null }> => {
      if (!user) {
        return { error: "Nenhuma sessão ativa." };
      }
      try {
        const { url } = await uploadUserProfileAvatar(file, user.id);

        // Atualização otimista imediata na Navbar e cache local
        setAvatarUrl(url);
        writeCachedAvatar(user.id, url);

        const supabase = createSupabaseBrowserClient();
        if (supabase) {
          // Persiste em user_metadata (nativo do Supabase Auth, sem depender de tabela profiles)
          const { error: authErr } = await supabase.auth.updateUser({
            data: { avatar_url: url },
          });
          if (authErr) {
            return { error: translateAuthError(authErr.message) };
          }
        }

        return { error: null };
      } catch (err) {
        return {
          error:
            err instanceof Error
              ? err.message
              : "Não foi possível atualizar a foto de perfil.",
        };
      }
    },
    [user]
  );

  const removeAvatar = useCallback(async (): Promise<{ error: string | null }> => {
    if (!user) {
      return { error: "Nenhuma sessão ativa." };
    }
    setAvatarUrl(null);
    writeCachedAvatar(user.id, null);

    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await removeUserProfileAvatarAssets(supabase, user.id);
      const { error: authErr } = await supabase.auth.updateUser({
        data: { avatar_url: null },
      });
      if (authErr) {
        return { error: translateAuthError(authErr.message) };
      }
    }
    return { error: null };
  }, [user]);

  const importGuestData = useCallback(() => {
    if (!user) return;
    const guestData = readScopedStorage(null);
    useAppStore.getState().importGuestDataIntoCurrentAccount(guestData);
    clearGuestScopedStorage();
    setPendingGuestImport(null);
  }, [user]);

  const dismissGuestImport = useCallback(() => {
    setPendingGuestImport(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      username,
      avatarUrl,
      loading,
      supabaseConfigured,
      syncStatus,
      lastSyncedAt,
      pendingGuestImport,
      signIn,
      signUp,
      signOut,
      updateDisplayName,
      updateAvatar,
      removeAvatar,
      importGuestData,
      dismissGuestImport,
      ensureAgentLoaded,
      ensureCampaignLoaded,
    }),
    [
      user,
      username,
      avatarUrl,
      loading,
      supabaseConfigured,
      syncStatus,
      lastSyncedAt,
      pendingGuestImport,
      signIn,
      signUp,
      signOut,
      updateDisplayName,
      updateAvatar,
      removeAvatar,
      importGuestData,
      dismissGuestImport,
      ensureAgentLoaded,
      ensureCampaignLoaded,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth deve ser usado dentro de <AuthProvider>.");
  }
  return ctx;
}
