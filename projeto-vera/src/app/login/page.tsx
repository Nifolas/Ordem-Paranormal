"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Info, Lock, Mail, User } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button, Card, Input } from "@/components/ui/primitives";
import { sanitizeInternalRedirect } from "@/lib/auth-guard";
import { cn } from "@/lib/utils";

type AuthTab = "entrar" | "criar";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, supabaseConfigured, signIn, signUp } = useAuth();

  const redirectTarget = sanitizeInternalRedirect(
    searchParams.get("redirect"),
    "/agentes"
  );
  const isAccountRequired =
    searchParams.get("motivo") === "conta-obrigatoria";
  const initialTab: AuthTab =
    searchParams.get("tab") === "criar" ? "criar" : "entrar";

  const [tab, setTab] = useState<AuthTab>(initialTab);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    const requestedTab = searchParams.get("tab");
    if (requestedTab === "criar" || requestedTab === "entrar") {
      setTab(requestedTab);
    }
    if (searchParams.get("error") === "auth_callback") {
      setErrorMsg(
        "Não foi possível concluir a confirmação da sessão. Tente entrar novamente."
      );
    }
  }, [searchParams]);

  useEffect(() => {
    if (!loading && user) {
      router.replace(redirectTarget);
    }
  }, [loading, user, router, redirectTarget]);

  const switchTab = (next: AuthTab) => {
    setTab(next);
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!supabaseConfigured) {
      setErrorMsg(
        "Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY no .env.local para habilitar o login na nuvem."
      );
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setErrorMsg("Informe um e-mail válido.");
      return;
    }

    if (tab === "entrar") {
      if (!password) {
        setErrorMsg("Informe sua senha.");
        return;
      }
      setSubmitting(true);
      const { error } = await signIn(cleanEmail, password);
      setSubmitting(false);
      if (error) {
        setErrorMsg(error);
        return;
      }
      router.push(redirectTarget);
      return;
    }

    // Criar Conta
    if (username.trim().length < 2) {
      setErrorMsg("Informe um nome de usuário com pelo menos 2 caracteres.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("As senhas informadas não coincidem.");
      return;
    }

    setSubmitting(true);
    const { error, needsEmailConfirmation } = await signUp(
      username,
      cleanEmail,
      password,
      redirectTarget
    );
    setSubmitting(false);

    if (error) {
      setErrorMsg(error);
      return;
    }

    if (needsEmailConfirmation) {
      setInfoMsg(
        "Conta criada! Verifique seu e-mail para confirmar o cadastro e depois faça login."
      );
      setTab("entrar");
      setPassword("");
      setConfirmPassword("");
      return;
    }

    router.push(redirectTarget);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-md flex-col justify-center px-4 py-10">
      <Card className="rounded-[3px] border-[#292932] bg-[#141418] p-6 sm:p-7 space-y-5">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-[#292932] pb-4">
          <BrandLogo className="h-9 w-9 shrink-0" />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9A9AA6]">
              ORDO REALITAS // CREDENCIAIS
            </p>
            <h1 className="font-display text-lg font-bold tracking-tight text-[#ECECEF]">
              Acesso ao Dossiê V.E.R.A.
            </h1>
          </div>
        </div>

        {/* Aviso limpo quando redirecionado por bloqueio de conta obrigatória */}
        {isAccountRequired && (
          <div className="flex items-start gap-2.5 rounded-[3px] border border-[#3E3E4B] bg-[#1B1B21] px-3.5 py-2.5 text-xs text-[#ECECEF]">
            <Info
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A9AA6]"
              strokeWidth={1.75}
            />
            <p className="leading-relaxed">
              Crie uma conta ou entre para criar e salvar seus agentes e
              campanhas na nuvem.
            </p>
          </div>
        )}

        {/* Aviso discreto se .env.local ainda não tiver Supabase */}
        {!supabaseConfigured && (
          <div className="rounded-[3px] border border-amber-500/30 bg-[#1B1B21] px-3.5 py-2.5 text-xs text-[#9A9AA6] space-y-1">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              <span>Login na nuvem aguardando configuração</span>
            </div>
            <p className="leading-relaxed">
              O login na nuvem depende de{" "}
              <code className="text-[#ECECEF]">NEXT_PUBLIC_SUPABASE_URL</code> e{" "}
              <code className="text-[#ECECEF]">
                NEXT_PUBLIC_SUPABASE_ANON_KEY
              </code>{" "}
              no <code className="text-[#ECECEF]">.env.local</code>. Enquanto
              isso, suas fichas continuam salvas localmente neste navegador.
            </p>
          </div>
        )}

        {/* Abas Entrar / Criar Conta */}
        <div className="grid grid-cols-2 gap-1 rounded-[3px] border border-[#292932] bg-[#0D0D10] p-1">
          <button
            type="button"
            onClick={() => switchTab("entrar")}
            className={cn(
              "rounded-[2px] py-1.5 text-xs font-medium transition-colors",
              tab === "entrar"
                ? "bg-[#1B1B21] text-[#ECECEF] border border-[#3E3E4B]"
                : "text-[#9A9AA6] hover:text-[#ECECEF] border border-transparent"
            )}
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => switchTab("criar")}
            className={cn(
              "rounded-[2px] py-1.5 text-xs font-medium transition-colors",
              tab === "criar"
                ? "bg-[#1B1B21] text-[#ECECEF] border border-[#3E3E4B]"
                : "text-[#9A9AA6] hover:text-[#ECECEF] border border-transparent"
            )}
          >
            Criar Conta
          </button>
        </div>

        {errorMsg && (
          <div className="flex items-start gap-2 rounded-[3px] border border-red-500/40 bg-red-950/30 px-3 py-2.5 text-xs text-red-300">
            <AlertCircle
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              strokeWidth={1.5}
            />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="flex items-start gap-2 rounded-[3px] border border-emerald-500/40 bg-emerald-950/30 px-3 py-2.5 text-xs text-emerald-300">
            <CheckCircle2
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              strokeWidth={1.5}
            />
            <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {tab === "criar" && (
            <div className="space-y-1.5">
              <label
                htmlFor="login-username"
                className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]"
              >
                Nome de Usuário
              </label>
              <div className="relative">
                <User
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E7A]"
                  strokeWidth={1.5}
                />
                <Input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ex.: Arthur Cervero"
                  className="pl-9"
                  required
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]"
            >
              E-mail
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E7A]"
                strokeWidth={1.5}
              />
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="agente@ordorealitas.org"
                className="pl-9"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]"
            >
              Senha
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E7A]"
                strokeWidth={1.5}
              />
              <Input
                id="login-password"
                type="password"
                autoComplete={
                  tab === "entrar" ? "current-password" : "new-password"
                }
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="pl-9"
                required
              />
            </div>
          </div>

          {tab === "criar" && (
            <div className="space-y-1.5">
              <label
                htmlFor="login-confirm-password"
                className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]"
              >
                Confirmar Senha
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E7A]"
                  strokeWidth={1.5}
                />
                <Input
                  id="login-confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repita sua senha"
                  className="pl-9"
                  required
                />
              </div>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full mt-1"
            disabled={submitting || !supabaseConfigured}
          >
            {submitting
              ? "Autenticando..."
              : tab === "entrar"
              ? "Entrar"
              : "Criar Conta"}
          </Button>
        </form>

        <div className="border-t border-[#292932] pt-3.5 text-center space-y-1">
          <Link
            href="/compendio"
            className="font-mono text-[11px] text-[#9A9AA6] hover:text-[#ECECEF] underline"
          >
            Continuar como visitante (apenas consulta ao Compêndio)
          </Link>
          <p className="text-[11px] text-[#6E6E7A]">
            O modo visitante permite consultar regras e bestiário, sem criação
            de agentes ou campanhas.
          </p>
        </div>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-md items-center justify-center px-4">
          <p className="font-mono text-xs text-[#9A9AA6]">Carregando...</p>
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
