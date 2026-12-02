export type LoginReason = "conta-obrigatoria";
export type LoginTab = "entrar" | "criar";

/**
 * Valida e higieniza um destino de redirecionamento pós-login,
 * aceitando apenas rotas internas iniciadas com "/" (bloqueando "//", URLs externas e loop para "/login").
 */
export function sanitizeInternalRedirect(
  raw: string | null | undefined,
  fallback = "/agentes"
): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback;
  if (trimmed === "/login" || trimmed.startsWith("/login?")) return fallback;
  return trimmed;
}

/**
 * Monta a URL de `/login` preservando destino de retorno, motivo do bloqueio e aba inicial.
 */
export function buildLoginUrl(options?: {
  redirect?: string;
  motivo?: LoginReason;
  tab?: LoginTab;
}): string {
  const params = new URLSearchParams();
  if (options?.redirect) {
    const safe = sanitizeInternalRedirect(options.redirect, "");
    if (safe) params.set("redirect", safe);
  }
  if (options?.motivo) {
    params.set("motivo", options.motivo);
  }
  if (options?.tab && options.tab !== "entrar") {
    params.set("tab", options.tab);
  }
  const qs = params.toString();
  return qs ? `/login?${qs}` : "/login";
}
