"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Agent,
  AgentClassId,
  Campaign,
  HomebrewState,
} from "@/types/ordem";
import { getClassById } from "@/data/classes";
import { buildAgentUpsertPayload } from "@/lib/supabase/cloud-merge";
import {
  deleteUserBucketAsset,
  promoteDataUrlToBucket,
} from "@/lib/supabase/storage-upload";

export interface AgentSummaryRow {
  id: string;
  name: string;
  class_name: string | null;
  nex: number | null;
  avatar_url: string | null;
  updated_at: string | null;
}

export interface CampaignSummaryRow {
  id: string;
  name: string;
  description: string | null;
  updated_at: string | null;
}

export type HomebrewKind =
  | "weapon"
  | "item"
  | "ritual"
  | "ability"
  | "origin"
  | "trail"
  | "power"
  | "modification"
  | "curse";

export interface FlatHomebrewRecord {
  id: string;
  kind: HomebrewKind;
  name: string;
  data: unknown;
}

const VALID_CLASS_IDS: AgentClassId[] = [
  "combatente",
  "especialista",
  "ocultista",
  "sobrevivente",
  "devoto",
  "predador",
];

function resolveClassIdFromName(className: string | null): AgentClassId {
  if (!className) return "combatente";
  const norm = className.trim().toLowerCase();
  if (VALID_CLASS_IDS.includes(norm as AgentClassId)) {
    return norm as AgentClassId;
  }
  if (norm.includes("espec")) return "especialista";
  if (norm.includes("ocult")) return "ocultista";
  if (norm.includes("sobrev")) return "sobrevivente";
  if (norm.includes("devot")) return "devoto";
  if (norm.includes("predad")) return "predador";
  return "combatente";
}

/**
 * Cria um stub leve de Agent a partir das colunas parciais da listagem `/agentes`,
 * evitando baixar o campo `data` (jsonb) inteiro até o usuário abrir `/agente/[id]`.
 */
export function buildAgentStubFromSummary(row: AgentSummaryRow): Agent {
  const now = row.updated_at ?? new Date().toISOString();
  const classId = resolveClassIdFromName(row.class_name);
  return {
    id: row.id,
    name: row.name || "Agente sem nome",
    player: "",
    avatar: row.avatar_url ?? "",
    nex: typeof row.nex === "number" ? row.nex : 5,
    stage: classId === "sobrevivente" ? 1 : undefined,
    patente: "Recruta",
    cloudStub: true,
    classId,
    trilhaId: null,
    originId: "academico",
    attributes: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 },
    skills: {} as Agent["skills"],
    status: {
      pv: { current: 1, temp: 0, maxOverride: null, autoCalc: true },
      pe: { current: 1, temp: 0, maxOverride: null, autoCalc: true },
      san: { current: 1, temp: 0, maxOverride: null, autoCalc: true },
      machucado: false,
      morrendo: false,
      enlouquecendo: false,
    },
    defense: {
      protectionBonus: 0,
      otherBonus: 0,
      displacement: 9,
      resistances: {},
    },
    ritualDTBonus: 0,
    attacks: [],
    abilities: [],
    rituals: [],
    inventory: [],
    description: {
      appearance: "",
      personality: "",
      background: "",
      objective: "",
      favorites: "",
      notes: "",
    },
    createdAt: now,
    updatedAt: now,
  };
}

export function buildCampaignStubFromSummary(row: CampaignSummaryRow): Campaign {
  const now = row.updated_at ?? new Date().toISOString();
  return {
    id: row.id,
    name: row.name || "Campanha sem nome",
    description: row.description ?? "",
    agentIds: [],
    enabledSources: ["livro_basico", "sobrevivendo_ao_horror", "homebrew"],
    optionalRules: [],
    membraneState: "Estável",
    initiative: [],
    activeTurnIndex: 0,
    round: 1,
    gmNotes: "",
    clues: [],
    createdAt: now,
    updatedAt: now,
  };
}

/* ============================================================================
   BUSCA PARCIAL PARA LISTAGENS (LEVE — SEM BAIXAR JSONB PESADO)
   ============================================================================ */

export async function fetchAgentSummaries(
  supabase: SupabaseClient,
  userId: string
): Promise<AgentSummaryRow[] | null> {
  try {
    const { data, error } = await supabase
      .from("agents")
      .select("id, name, class_name, nex, avatar_url, updated_at")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (error || !data) return null;
    return data as AgentSummaryRow[];
  } catch {
    return null;
  }
}

export async function fetchFullAgentById(
  supabase: SupabaseClient,
  userId: string,
  agentId: string
): Promise<Agent | null> {
  try {
    const { data, error } = await supabase
      .from("agents")
      .select("id, avatar_url, data, updated_at")
      .eq("user_id", userId)
      .eq("id", agentId)
      .maybeSingle();

    if (error || !data?.data) return null;
    const sheet = data.data as Agent;
    return {
      ...sheet,
      id: data.id as string,
      avatar: (data.avatar_url as string | null) ?? sheet.avatar,
      updatedAt: (data.updated_at as string | null) ?? sheet.updatedAt,
    };
  } catch {
    return null;
  }
}

export async function fetchCampaignSummaries(
  supabase: SupabaseClient,
  userId: string
): Promise<CampaignSummaryRow[] | null> {
  try {
    const { data, error } = await supabase
      .from("campaigns")
      .select("id, name, description, updated_at")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (error || !data) return null;
    return data as CampaignSummaryRow[];
  } catch {
    return null;
  }
}

export async function fetchFullCampaignById(
  supabase: SupabaseClient,
  userId: string,
  campaignId: string
): Promise<Campaign | null> {
  try {
    const { data, error } = await supabase
      .from("campaigns")
      .select("id, data, updated_at")
      .eq("user_id", userId)
      .eq("id", campaignId)
      .maybeSingle();

    if (error || !data?.data) return null;
    const campaign = data.data as Campaign;
    return {
      ...campaign,
      id: data.id as string,
      updatedAt: (data.updated_at as string | null) ?? campaign.updatedAt,
    };
  } catch {
    return null;
  }
}

/* ============================================================================
   SANITIZAÇÃO (ZERO BASE64 NO BANCO) + UPSERT / DELETE POR REGISTRO
   ============================================================================ */

async function sanitizeAgentForCloud(
  supabase: SupabaseClient,
  userId: string,
  agent: Agent
): Promise<{ cleanAgent: Agent; avatarUrl: string | null }> {
  let avatarUrl: string | null = agent.avatar ?? null;

  if (avatarUrl && avatarUrl.startsWith("data:image/")) {
    avatarUrl = await promoteDataUrlToBucket(
      supabase,
      userId,
      avatarUrl,
      "avatars",
      agent.id
    );
  }

  // Também promove retratos de aliados se algum ainda estiver em Base64
  const cleanAllies = agent.allies
    ? await Promise.all(
        agent.allies.map(async (ally) => {
          if (ally.avatar && ally.avatar.startsWith("data:image/")) {
            const uploaded = await promoteDataUrlToBucket(
              supabase,
              userId,
              ally.avatar,
              "allies",
              `${agent.id}_${ally.id}`
            );
            return { ...ally, avatar: uploaded ?? undefined };
          }
          return ally;
        })
      )
    : undefined;

  const cleanAgent: Agent = {
    ...agent,
    avatar: avatarUrl ?? "",
    ...(cleanAllies ? { allies: cleanAllies } : {}),
  };

  return { cleanAgent, avatarUrl };
}

export async function upsertAgentRecord(
  supabase: SupabaseClient,
  userId: string,
  agent: Agent
): Promise<{ ok: boolean; avatarUrl?: string | null }> {
  try {
    const { cleanAgent, avatarUrl } = await sanitizeAgentForCloud(
      supabase,
      userId,
      agent
    );
    const cls = getClassById(cleanAgent.classId);

    // `ignoreDuplicates` NÃO é usado: o conflito de `id` sempre atualiza a linha.
    // `.select().single()` garante que a linha foi realmente gravada/retornada.
    const { data, error } = await supabase
      .from("agents")
      .upsert(
        buildAgentUpsertPayload(userId, cleanAgent, cls.name, avatarUrl),
        { onConflict: "id" }
      )
      .select("id, updated_at")
      .single();

    return { ok: !error && Boolean(data?.id), avatarUrl };
  } catch {
    return { ok: false };
  }
}

export async function deleteAgentRecord(
  supabase: SupabaseClient,
  userId: string,
  agentId: string
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("agents")
      .delete()
      .eq("user_id", userId)
      .eq("id", agentId);
    await deleteUserBucketAsset(supabase, userId, "avatars", agentId);
    return !error;
  } catch {
    return false;
  }
}

export async function upsertCampaignRecord(
  supabase: SupabaseClient,
  userId: string,
  campaign: Campaign
): Promise<boolean> {
  try {
    const { error } = await supabase.from("campaigns").upsert(
      {
        id: campaign.id,
        user_id: userId,
        name: campaign.name,
        description: campaign.description ?? "",
        data: campaign,
        updated_at: campaign.updatedAt ?? new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    return !error;
  } catch {
    return false;
  }
}

export async function deleteCampaignRecord(
  supabase: SupabaseClient,
  userId: string,
  campaignId: string
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("campaigns")
      .delete()
      .eq("user_id", userId)
      .eq("id", campaignId);
    return !error;
  } catch {
    return false;
  }
}

/* ============================================================================
   HOMEBREWS (`public.homebrews`: id, user_id, kind, name, data, updated_at)
   ============================================================================ */

export function flattenHomebrewState(hb: HomebrewState): FlatHomebrewRecord[] {
  const out: FlatHomebrewRecord[] = [];
  const pushAll = (kind: HomebrewKind, list?: { id: string; name: string }[]) => {
    for (const entry of list ?? []) {
      if (entry?.id) {
        out.push({ id: entry.id, kind, name: entry.name || entry.id, data: entry });
      }
    }
  };
  pushAll("weapon", hb.weapons);
  pushAll("item", hb.items);
  pushAll("ritual", hb.rituals);
  pushAll("ability", hb.abilities);
  pushAll("origin", hb.origins);
  pushAll("trail", hb.trails);
  pushAll("power", hb.powers);
  pushAll("modification", hb.modifications);
  pushAll("curse", hb.curses);
  return out;
}

export async function fetchUserHomebrews(
  supabase: SupabaseClient,
  userId: string
): Promise<Partial<HomebrewState> | null> {
  try {
    const { data, error } = await supabase
      .from("homebrews")
      .select("id, kind, name, data")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (error || !data) return null;

    const result: HomebrewState = {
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

    for (const row of data) {
      const payload = row.data;
      if (!payload || typeof payload !== "object") continue;
      switch (row.kind as HomebrewKind) {
        case "weapon":
          result.weapons.push(payload as HomebrewState["weapons"][number]);
          break;
        case "item":
          result.items.push(payload as HomebrewState["items"][number]);
          break;
        case "ritual":
          result.rituals.push(payload as HomebrewState["rituals"][number]);
          break;
        case "ability":
          result.abilities.push(payload as HomebrewState["abilities"][number]);
          break;
        case "origin":
          result.origins.push(payload as HomebrewState["origins"][number]);
          break;
        case "trail":
          result.trails?.push(payload as NonNullable<HomebrewState["trails"]>[number]);
          break;
        case "power":
          result.powers?.push(payload as NonNullable<HomebrewState["powers"]>[number]);
          break;
        case "modification":
          result.modifications?.push(
            payload as NonNullable<HomebrewState["modifications"]>[number]
          );
          break;
        case "curse":
          result.curses?.push(payload as NonNullable<HomebrewState["curses"]>[number]);
          break;
      }
    }

    return result;
  } catch {
    return null;
  }
}

export async function upsertHomebrewRecord(
  supabase: SupabaseClient,
  userId: string,
  record: FlatHomebrewRecord
): Promise<boolean> {
  try {
    const { error } = await supabase.from("homebrews").upsert(
      {
        id: record.id,
        user_id: userId,
        kind: record.kind,
        name: record.name,
        data: record.data,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    return !error;
  } catch {
    return false;
  }
}

export async function deleteHomebrewRecord(
  supabase: SupabaseClient,
  userId: string,
  homebrewId: string
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("homebrews")
      .delete()
      .eq("user_id", userId)
      .eq("id", homebrewId);
    return !error;
  } catch {
    return false;
  }
}
