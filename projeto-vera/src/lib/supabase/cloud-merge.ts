import type { Agent } from "@/types/ordem";

/** Converte ISO (`Z` ou `+00:00`) em epoch ms; NaN vira 0. */
export function toEpoch(value: string | null | undefined): number {
  if (!value) return 0;
  const t = Date.parse(value);
  return Number.isFinite(t) ? t : 0;
}

/** Ficha completa = não é stub da listagem e possui dados de perícias. */
export function isFullAgent(agent: Agent): boolean {
  return (
    !agent.cloudStub &&
    Boolean(agent.skills && Object.keys(agent.skills).length > 0)
  );
}

export interface AgentMergeResult {
  /** Ficha que deve ir para a memória (stub apenas se a nuvem for mais nova/inexistente local). */
  source: "local" | "cloud";
  /** O cache local é mais novo que a nuvem: precisa reenviar (reload dentro do debounce, 403 antigo...). */
  needsPush: boolean;
}

/**
 * Regra de mesclagem nuvem × cache local, comparando instantes reais
 * (nunca strings: Postgres devolve `+00:00`, o app grava `Z`).
 */
export function resolveAgentMerge(
  cloudUpdatedAt: string | null,
  cached: Agent | undefined
): AgentMergeResult {
  if (!cached || !isFullAgent(cached)) {
    return { source: "cloud", needsPush: false };
  }
  const cloudT = toEpoch(cloudUpdatedAt);
  const localT = toEpoch(cached.updatedAt);
  if (!cloudUpdatedAt || localT >= cloudT) {
    return { source: "local", needsPush: localT > cloudT };
  }
  return { source: "cloud", needsPush: false };
}

/** Payload exato enviado ao `public.agents` (sem flags internas). */
export function buildAgentUpsertPayload(
  userId: string,
  agent: Agent,
  className: string,
  avatarUrl: string | null
) {
  const { cloudStub: _stub, ...clean } = agent;
  void _stub;
  return {
    id: clean.id,
    user_id: userId,
    name: clean.name,
    class_name: className,
    nex: clean.nex ?? 0,
    avatar_url: avatarUrl,
    data: clean,
    updated_at: clean.updatedAt ?? new Date().toISOString(),
  };
}
