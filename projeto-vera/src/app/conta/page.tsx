"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  HardDrive,
  LogOut,
  Save,
  User,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useAppStore } from "@/store/useAppStore";
import { Button, Card, Input } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export default function ContaPage() {
  const router = useRouter();
  const { user, username, loading, syncStatus, updateDisplayName, signOut } =
    useAuth();
  const { agents, campaigns } = useAppStore();

  const [displayName, setDisplayName] = useState(username);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    setDisplayName(username);
  }, [username]);

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-xl items-center justify-center px-4">
        <p className="font-mono text-xs text-[#9A9AA6]">
          Carregando perfil...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-md flex-col justify-center px-4 py-10">
        <Card className="rounded-[3px] border-[#292932] bg-[#141418] p-6 text-center space-y-4">
          <User
            className="mx-auto h-7 w-7 text-[#9A9AA6]"
            strokeWidth={1.5}
          />
          <div className="space-y-1">
            <h1 className="font-display text-base font-bold text-[#ECECEF]">
              Nenhuma conta conectada
            </h1>
            <p className="text-xs text-[#9A9AA6]">
              Faça login para sincronizar suas fichas, campanhas e criações na
              nuvem com isolamento por usuário.
            </p>
          </div>
          <Link href="/login" className="block">
            <Button variant="primary" className="w-full">
              Ir para Login
            </Button>
          </Link>
        </Card>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);
    const { error } = await updateDisplayName(displayName);
    setSaving(false);
    if (error) {
      setFeedback({ type: "err", text: error });
      return;
    }
    setFeedback({ type: "ok", text: "Nome de exibição atualizado." });
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 space-y-5">
      <div className="border-b border-[#292932] pb-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9A9AA6]">
          ORDO REALITAS // PERFIL DO OPERADOR
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#ECECEF] mt-1">
          Minha Conta
        </h1>
      </div>

      <Card className="rounded-[3px] border-[#292932] bg-[#141418] p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#292932] pb-4">
          <div>
            <p className="text-sm font-semibold text-[#ECECEF]">{username}</p>
            <p className="font-mono text-xs text-[#9A9AA6]">{user.email}</p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#292932] bg-[#1B1B21] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#ECECEF]">
            {syncStatus === "local" ? (
              <>
                <HardDrive className="h-3 w-3 text-[#9A9AA6]" strokeWidth={1.5} />
                Sessão local
              </>
            ) : (
              <>
                <Cloud
                  className={cn(
                    "h-3 w-3",
                    syncStatus === "syncing"
                      ? "text-amber-300"
                      : "text-emerald-400"
                  )}
                  strokeWidth={1.5}
                />
                {syncStatus === "syncing"
                  ? "Sincronizando..."
                  : "Conectado na nuvem"}
              </>
            )}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-[3px] border border-[#292932] bg-[#1B1B21] px-3.5 py-2.5">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Agentes nesta conta
            </span>
            <span className="mt-1 block font-mono text-xl font-bold tabular-nums text-[#ECECEF]">
              {agents.length}
            </span>
          </div>
          <div className="rounded-[3px] border border-[#292932] bg-[#1B1B21] px-3.5 py-2.5">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Campanhas nesta conta
            </span>
            <span className="mt-1 block font-mono text-xl font-bold tabular-nums text-[#ECECEF]">
              {campaigns.length}
            </span>
          </div>
        </div>

        {feedback && (
          <div
            className={cn(
              "flex items-center gap-2 rounded-[3px] border px-3 py-2 text-xs",
              feedback.type === "ok"
                ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-300"
                : "border-red-500/40 bg-red-950/30 text-red-300"
            )}
          >
            {feedback.type === "ok" ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            ) : (
              <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-3">
          <div className="space-y-1.5">
            <label
              htmlFor="account-display-name"
              className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]"
            >
              Nome de Exibição
            </label>
            <Input
              id="account-display-name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Seu nome na Navbar"
              required
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#292932]">
            <Button type="submit" variant="primary" size="sm" disabled={saving}>
              <Save className="h-3.5 w-3.5" strokeWidth={1.5} />
              {saving ? "Salvando..." : "Salvar Alterações"}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleSignOut()}
              className="text-red-400 hover:border-red-500/40 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
              Sair da Conta
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
