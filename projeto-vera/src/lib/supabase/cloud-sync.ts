"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Agent,
  Campaign,
  HandoutDocument,
  HomebrewState,
} from "@/types/ordem";

export interface UserProfileRecord {
  id: string;
  username: string | null;
  homebrew_data?: {
    homebrew?: HomebrewState;
    handouts?: HandoutDocument[];
  } | null;
}

export async function fetchUserProfile(
  supabase: SupabaseClient,
  userId: string
): Promise<UserProfileRecord | null> {
  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, username, homebrew_data")
      .eq("id", userId)
      .maybeSingle();

    if (!error && data) {
      return data as UserProfileRecord;
    }

    // Fallback caso a coluna `homebrew_data` ainda não exista na tabela `profiles`
    const fallback = await supabase
      .from("profiles")
      .select("id, username")
      .eq("id", userId)
      .maybeSingle();

    if (!fallback.error && fallback.data) {
      return fallback.data as UserProfileRecord;
    }
  } catch {
    // Tabela pode não existir ainda
  }
  return null;
}

export async function upsertUserProfile(
  supabase: SupabaseClient,
  userId: string,
  payload: {
    username?: string;
    homebrew_data?: {
      homebrew: HomebrewState;
      handouts: HandoutDocument[];
    };
  }
): Promise<boolean> {
  try {
    const { error } = await supabase.from("profiles").upsert(
      {
        id: userId,
        ...payload,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    if (!error) return true;

    // Fallback se a coluna homebrew_data ou updated_at ainda não existir
    if (payload.username !== undefined) {
      const retry = await supabase
        .from("profiles")
        .upsert({ id: userId, username: payload.username }, { onConflict: "id" });
      return !retry.error;
    }
  } catch {
    // Ignorar silenciosamente se tabela não existir
  }
  return false;
}

export async function fetchUserAgents(
  supabase: SupabaseClient,
  userId: string
): Promise<Agent[] | null> {
  try {
    const { data, error } = await supabase
      .from("agents")
      .select("id, sheet_data, updated_at")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (error || !data) return null;

    const agents: Agent[] = [];
    for (const row of data) {
      const sheet = row.sheet_data as Agent | null;
      if (sheet && typeof sheet === "object" && sheet.id) {
        agents.push(sheet);
      }
    }
    return agents;
  } catch {
    return null;
  }
}

export async function syncUserAgentsToCloud(
  supabase: SupabaseClient,
  userId: string,
  agents: Agent[],
  knownCloudIds: Set<string>
): Promise<Set<string>> {
  const nextIds = new Set(agents.map((a) => a.id));
  try {
    if (agents.length > 0) {
      const rows = agents.map((agent) => ({
        id: agent.id,
        user_id: userId,
        name: agent.name,
        sheet_data: agent,
        updated_at: agent.updatedAt ?? new Date().toISOString(),
      }));
      await supabase.from("agents").upsert(rows, { onConflict: "id" });
    }

    const removedIds = [...knownCloudIds].filter((id) => !nextIds.has(id));
    if (removedIds.length > 0) {
      await supabase
        .from("agents")
        .delete()
        .eq("user_id", userId)
        .in("id", removedIds);
    }
  } catch {
    // Falha de rede ou tabela ausente não deve interromper uso local
  }
  return nextIds;
}

export async function fetchUserCampaigns(
  supabase: SupabaseClient,
  userId: string
): Promise<Campaign[] | null> {
  try {
    const ownedPromise = supabase
      .from("campaigns")
      .select("id, campaign_data, updated_at")
      .eq("owner_id", userId)
      .order("updated_at", { ascending: false });

    const memberPromise = supabase
      .from("campaign_members")
      .select("campaign_id")
      .eq("user_id", userId);

    const [ownedRes, memberRes] = await Promise.all([
      ownedPromise,
      memberPromise,
    ]);

    if (ownedRes.error) return null;

    const byId = new Map<string, Campaign>();
    for (const row of ownedRes.data ?? []) {
      const c = row.campaign_data as Campaign | null;
      if (c && typeof c === "object" && c.id) {
        byId.set(c.id, c);
      }
    }

    const memberIds = (memberRes.data ?? [])
      .map((r) => r.campaign_id as string)
      .filter((id) => Boolean(id) && !byId.has(id));

    if (memberIds.length > 0) {
      const { data: sharedRows } = await supabase
        .from("campaigns")
        .select("id, campaign_data")
        .in("id", memberIds);

      for (const row of sharedRows ?? []) {
        const c = row.campaign_data as Campaign | null;
        if (c && typeof c === "object" && c.id) {
          byId.set(c.id, c);
        }
      }
    }

    return [...byId.values()];
  } catch {
    return null;
  }
}

export async function syncUserCampaignsToCloud(
  supabase: SupabaseClient,
  userId: string,
  campaigns: Campaign[],
  knownCloudIds: Set<string>
): Promise<Set<string>> {
  const nextIds = new Set(campaigns.map((c) => c.id));
  try {
    if (campaigns.length > 0) {
      const rows = campaigns.map((campaign) => ({
        id: campaign.id,
        owner_id: userId,
        name: campaign.name,
        campaign_data: campaign,
        updated_at: campaign.updatedAt ?? new Date().toISOString(),
      }));
      await supabase.from("campaigns").upsert(rows, { onConflict: "id" });
    }

    const removedIds = [...knownCloudIds].filter((id) => !nextIds.has(id));
    if (removedIds.length > 0) {
      await supabase
        .from("campaigns")
        .delete()
        .eq("owner_id", userId)
        .in("id", removedIds);
    }
  } catch {
    // Ignorar erros transitórios
  }
  return nextIds;
}
