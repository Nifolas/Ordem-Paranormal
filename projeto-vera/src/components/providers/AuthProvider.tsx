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
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  fetchUserAgents,
  fetchUserCampaigns,
  fetchUserProfile,
  syncUserAgentsToCloud,
  syncUserCampaignsToCloud,
  upsertUserProfile,
} from "@/lib/supabase/cloud-sync";
import {
  clearGuestScopedStorage,
  readScopedStorage,
} from "@/services/storage";
import { useAppStore } from "@/store/useAppStore";

export type SyncStatus = "cloud" | "local" | "syncing";

export interface PendingGuestImport {
  agentCount: number;
  campaignCount: number;
}

interface AuthContextValue {
  user: User | null;
  username: string;
  loading: boolean;
  supabaseConfigured: boolean;
  syncStatus: SyncStatus;
  pendingGuestImport: PendingGuestImport | null;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (
    username: string,
    email: string,
    password: string
  ) => Promise<{ error: string | null; needsEmailConfirmation?: boolean }>;
  signOut: () => Promise<void>;
  updateDisplayName: (newName: string) => Promise<{ error: string | null }>;
  importGuestData: () => void;
  dismissGuestImport: () => void;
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

function deriveUsername(user: User | null, profileName?: string | null): string {
  if (profileName?.trim()) return profileName.trim();
  const metaName =
    (user?.user_metadata?.username as string | undefined) ||
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined);
  if (metaName?.trim()) return metaName.trim();
  if (user?.email) return user.email.split("@")[0];
  return "Agente";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabaseConfigured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    supabaseConfigured ? "cloud" : "local"
  );
  const [pendingGuestImport, setPendingGuestImport] =
    useState<PendingGuestImport | null>(null);

  const cloudAgentIdsRef = useRef<Set<string>>(new Set());
  const cloudCampaignIdsRef = useRef<Set<string>>(new Set());
  const suppressAutoSyncRef = useRef<boolean>(false);
  const debounceTimerRef = useRef<number | null>(null);
  const activeUserIdRef = useRef<string | null>(null);

  const hydrateForUser = useCallback(async (nextUser: User | null) => {
    const store = useAppStore.getState();

    if (!nextUser) {
      activeUserIdRef.current = null;
      cloudAgentIdsRef.current = new Set();
      cloudCampaignIdsRef.current = new Set();
      setUser(null);
      setUsername("");
      setPendingGuestImport(null);
      setSyncStatus("local");
      suppressAutoSyncRef.current = true;
      store.switchStorageScope(null);
      suppressAutoSyncRef.current = false;
      setLoading(false);
      return;
    }

    // Troca imediata de memória para evitar qualquer resquício de outra conta
    if (activeUserIdRef.current !== nextUser.id) {
      store.clearSessionMemory();
    }

    activeUserIdRef.current = nextUser.id;
    setUser(nextUser);
    setUsername(deriveUsername(nextUser));

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      suppressAutoSyncRef.current = true;
      store.switchStorageScope(nextUser.id);
      suppressAutoSyncRef.current = false;
      setSyncStatus("local");
      setLoading(false);
      return;
    }

    setSyncStatus("syncing");
    const [profile, cloudAgents, cloudCampaigns] = await Promise.all([
      fetchUserProfile(supabase, nextUser.id),
      fetchUserAgents(supabase, nextUser.id),
      fetchUserCampaigns(supabase, nextUser.id),
    ]);

    // Confirma se o usuário ainda é o mesmo após o await
    if (activeUserIdRef.current !== nextUser.id) return;

    const resolvedName = deriveUsername(nextUser, profile?.username);
    setUsername(resolvedName);

    cloudAgentIdsRef.current = new Set((cloudAgents ?? []).map((a) => a.id));
    cloudCampaignIdsRef.current = new Set(
      (cloudCampaigns ?? []).map((c) => c.id)
    );

    suppressAutoSyncRef.current = true;
    store.switchStorageScope(nextUser.id, {
      agents: cloudAgents,
      campaigns: cloudCampaigns,
      homebrew: profile?.homebrew_data?.homebrew ?? null,
      handouts: profile?.homebrew_data?.handouts ?? null,
    });
    suppressAutoSyncRef.current = false;

    // Verifica se existem fichas/campanhas criadas como visitante para migração opcional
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

    setSyncStatus("cloud");
    setLoading(false);
  }, []);

  // Inicialização da sessão e listener de autenticação
  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      // Sem Supabase configurado: carrega namespace de visitante normalmente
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

  // Auto-save na nuvem com debounce de 1000ms quando logado
  useEffect(() => {
    if (!user || !supabaseConfigured) return;

    const unsubscribe = useAppStore.subscribe((state, prevState) => {
      if (suppressAutoSyncRef.current) return;
      if (state.activeScopeId !== user.id) return;

      const changed =
        state.agents !== prevState.agents ||
        state.campaigns !== prevState.campaigns ||
        state.homebrew !== prevState.homebrew ||
        state.handouts !== prevState.handouts;

      if (!changed) return;

      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = window.setTimeout(async () => {
        const supabase = createSupabaseBrowserClient();
        if (!supabase || activeUserIdRef.current !== user.id) return;

        const latest = useAppStore.getState();
        if (latest.activeScopeId !== user.id) return;

        setSyncStatus("syncing");
        const [nextAgentIds, nextCampIds] = await Promise.all([
          syncUserAgentsToCloud(
            supabase,
            user.id,
            latest.agents,
            cloudAgentIdsRef.current
          ),
          syncUserCampaignsToCloud(
            supabase,
            user.id,
            latest.campaigns,
            cloudCampaignIdsRef.current
          ),
          upsertUserProfile(supabase, user.id, {
            homebrew_data: {
              homebrew: latest.homebrew,
              handouts: latest.handouts,
            },
          }),
        ]);

        cloudAgentIdsRef.current = nextAgentIds;
        cloudCampaignIdsRef.current = nextCampIds;
        if (activeUserIdRef.current === user.id) {
          setSyncStatus("cloud");
        }
      }, 1000);
    });

    return () => {
      unsubscribe();
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [user, supabaseConfigured]);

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
    async (displayName: string, email: string, password: string) => {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        return {
          error:
            "Autenticação na nuvem não configurada neste ambiente (.env.local).",
        };
      }

      const cleanName = displayName.trim();
      const cleanEmail = email.trim();
      const redirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/auth/callback`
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

      if (data.user) {
        await upsertUserProfile(supabase, data.user.id, {
          username: cleanName,
        });
      }

      const needsEmailConfirmation = Boolean(data.user && !data.session);
      return { error: null, needsEmailConfirmation };
    },
    []
  );

  const signOut = useCallback(async () => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }

    // Limpa imediatamente o estado em memória para evitar qualquer vazamento na tela
    activeUserIdRef.current = null;
    cloudAgentIdsRef.current = new Set();
    cloudCampaignIdsRef.current = new Set();
    setUser(null);
    setUsername("");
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

    // Carrega o namespace isolado de visitante após sair
    suppressAutoSyncRef.current = true;
    useAppStore.getState().switchStorageScope(null);
    suppressAutoSyncRef.current = false;
  }, []);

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

      await upsertUserProfile(supabase, user.id, { username: clean });
      setUsername(clean);
      return { error: null };
    },
    [user]
  );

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
      loading,
      supabaseConfigured,
      syncStatus,
      pendingGuestImport,
      signIn,
      signUp,
      signOut,
      updateDisplayName,
      importGuestData,
      dismissGuestImport,
    }),
    [
      user,
      username,
      loading,
      supabaseConfigured,
      syncStatus,
      pendingGuestImport,
      signIn,
      signUp,
      signOut,
      updateDisplayName,
      importGuestData,
      dismissGuestImport,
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
