"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null | undefined;

function hasValidSupabaseEnv(): { url: string; key: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  if (key.includes("COLE_AQUI") || key.length < 20) return null;
  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  return hasValidSupabaseEnv() !== null;
}

/**
 * Cria (ou reutiliza) o cliente Supabase para o navegador.
 * Retorna `null` de forma segura se NEXT_PUBLIC_SUPABASE_URL ou
 * NEXT_PUBLIC_SUPABASE_ANON_KEY ainda não estiverem definidos no `.env.local`.
 */
export function createSupabaseBrowserClient(): SupabaseClient | null {
  if (typeof window === "undefined") return null;
  if (browserClient !== undefined) return browserClient;

  const env = hasValidSupabaseEnv();
  if (!env) {
    browserClient = null;
    return null;
  }

  browserClient = createBrowserClient(env.url, env.key);
  return browserClient;
}
