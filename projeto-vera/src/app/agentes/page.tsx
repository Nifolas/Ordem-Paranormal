"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Copy,
  DatabaseBackup,
  Download,
  ExternalLink,
  FolderOpen,
  Lock,
  LogIn,
  Plus,
  Search,
  Trash2,
  Upload,
  User,
  UserPlus,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { useAuth } from "@/components/providers/AuthProvider";
import { buildLoginUrl } from "@/lib/auth-guard";
import { BASE_ORIGINS, getOriginById } from "@/data/origins";
import { getClassById } from "@/data/classes";
import { BASE_TRAILS } from "@/data/trails";
import { COMMUNITY_TRAILS } from "@/data/supplements";
import { normalizeCatalogId } from "@/lib/ordem-rules";
import {
  exportAgentToJson,
  exportFullBackupToJson,
  parseImportedAgent,
  parseImportedBackup,
} from "@/services/storage";
import { cn, ELEMENT_STYLES } from "@/lib/utils";
import { SigilText } from "@/components/ui/SigilText";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";

export default function AgentesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const {
    agents,
    homebrew,
    loadSampleAgents,
    duplicateAgent,
    deleteAgent,
    importAgent,
    getBackupSnapshot,
    restoreBackup,
  } = useAppStore();

  const loginForNewAgentUrl = buildLoginUrl({
    redirect: "/agentes/novo",
    motivo: "conta-obrigatoria",
  });
  const loginForAgentesUrl = buildLoginUrl({
    redirect: "/agentes",
    motivo: "conta-obrigatoria",
    tab: "entrar",
  });
  const signupForAgentesUrl = buildLoginUrl({
    redirect: "/agentes",
    motivo: "conta-obrigatoria",
    tab: "criar",
  });

  const [query, setQuery] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const importAgentInputRef = useRef<HTMLInputElement>(null);
  const importBackupInputRef = useRef<HTMLInputElement>(null);

  const allTrails = useMemo(
    () => [...BASE_TRAILS, ...COMMUNITY_TRAILS, ...(homebrew.trails ?? [])],
    [homebrew.trails]
  );

  const filteredAgents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return agents;
    return agents.filter((a) => {
      const cls = getClassById(a.classId);
      const origin = getOriginById(a.originId, homebrew.origins);
      return (
        a.name.toLowerCase().includes(q) ||
        a.player.toLowerCase().includes(q) ||
        cls.name.toLowerCase().includes(q) ||
        (origin?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [agents, query, homebrew.origins]);

  const showMsg = (type: "ok" | "err", text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 4000);
  };

  const handleImportAgentFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!user) {
      e.target.value = "";
      router.push(loginForAgentesUrl);
      return;
    }
    try {
      const text = await file.text();
      const parsed = parseImportedAgent(text);
      const created = importAgent(parsed);
      if (!created) {
        router.push(loginForAgentesUrl);
        return;
      }
      showMsg("ok", `Dossiê "${created.name}" importado com sucesso.`);
    } catch (err) {
      showMsg(
        "err",
        err instanceof Error ? err.message : "Erro ao importar ficha."
      );
    } finally {
      e.target.value = "";
    }
  };

  const handleImportBackupFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!user) {
      e.target.value = "";
      router.push(loginForAgentesUrl);
      return;
    }
    try {
      const text = await file.text();
      const backup = parseImportedBackup(text);
      restoreBackup(backup);
      showMsg(
        "ok",
        `Backup restaurado (${backup.agents.length} agente(s), ${backup.campaigns.length} campanha(s)).`
      );
    } catch (err) {
      showMsg(
        "err",
        err instanceof Error ? err.message : "Erro ao restaurar backup."
      );
    } finally {
      e.target.value = "";
    }
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 space-y-6">
        <div className="border-b border-[#22222A] pb-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8E8E9E]">
            01 // ORDO REALITAS · REGISTROS ATIVOS
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F5] mt-1">
            <SigilText text="Meus Agentes" />
          </h1>
        </div>
        <Card className="p-10 text-center border-[#292932] bg-[#141418]">
          <p className="font-mono text-xs text-[#9A9AA6]">
            Verificando credenciais...
          </p>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#22222A] pb-5">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8E8E9E]">
              01 // ORDO REALITAS · REGISTROS ATIVOS
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F5] mt-1">
              Meus Agentes
            </h1>
          </div>

          <Link href={loginForNewAgentUrl}>
            <Button variant="primary" size="sm">
              <Plus className="h-3.5 w-3.5" /> Novo Agente
            </Button>
          </Link>
        </div>

        <Card className="mx-auto max-w-xl rounded-[3px] border-[#292932] bg-[#141418] p-8 sm:p-10 text-center space-y-5">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[3px] border border-[#292932] bg-[#1B1B21] text-[#ECECEF]">
            <Lock className="h-5 w-5" strokeWidth={1.5} />
          </div>

          <div className="space-y-2">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#9A9AA6]">
              CONTA NECESSÁRIA // SINCRONIZAÇÃO NA NUVEM
            </p>
            <h2 className="font-display text-xl font-bold tracking-tight text-[#ECECEF]">
              Entre ou crie uma conta para gerenciar seus agentes
            </h2>
            <p className="text-xs leading-relaxed text-[#9A9AA6] max-w-md mx-auto">
              Para criar, editar e manter suas fichas de agentes salvas com
              segurança na nuvem, é necessário estar autenticado no V.E.R.A.
            </p>
          </div>

          {agents.length > 0 && (
            <div className="rounded-[3px] border border-[#292932] bg-[#1B1B21] px-4 py-3 text-left text-xs text-[#9A9AA6]">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#ECECEF] mb-1">
                Dados locais preservados
              </p>
              <p className="leading-relaxed">
                Encontramos{" "}
                <strong className="text-[#ECECEF]">
                  {agents.length}{" "}
                  {agents.length === 1 ? "agente salvo" : "agentes salvos"}
                </strong>{" "}
                anteriormente neste navegador. Assim que você entrar ou criar
                sua conta, poderá importá-los com segurança sem perder nada.
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <Link href={signupForAgentesUrl}>
              <Button variant="primary">
                <UserPlus className="h-4 w-4" strokeWidth={1.5} /> Criar Conta
              </Button>
            </Link>
            <Link href={loginForAgentesUrl}>
              <Button variant="secondary">
                <LogIn className="h-4 w-4" strokeWidth={1.5} /> Entrar
              </Button>
            </Link>
          </div>

          <div className="border-t border-[#292932] pt-4">
            <Link
              href="/compendio"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#9A9AA6] hover:text-[#ECECEF] underline"
            >
              <BookOpen className="h-3.5 w-3.5" strokeWidth={1.5} />
              Explorar o Compêndio sem login
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 space-y-6">
      {/* Editorial Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[#22222A] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8E8E9E]">
            01 // ORDO REALITAS · REGISTROS ATIVOS
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F5] mt-1">
            <SigilText text="Meus Agentes" />
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={importAgentInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportAgentFile}
            className="hidden"
          />
          <input
            ref={importBackupInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportBackupFile}
            className="hidden"
          />

          <Button
            variant="outline"
            size="sm"
            onClick={() => importAgentInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" /> Importar Ficha
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => exportFullBackupToJson(getBackupSnapshot())}
          >
            <DatabaseBackup className="h-3.5 w-3.5" /> Backup JSON
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => importBackupInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" /> Restaurar
          </Button>

          <Link href="/agentes/novo">
            <Button variant="primary" size="sm">
              <Plus className="h-3.5 w-3.5" /> Novo Agente
            </Button>
          </Link>
        </div>
      </div>

      {feedback && (
        <div
          className={cn(
            "rounded-sm border px-4 py-2.5 text-xs font-medium",
            feedback.type === "ok"
              ? "border-emerald-600/40 bg-emerald-600/10 text-emerald-300"
              : "border-red-600/40 bg-red-600/10 text-red-300"
          )}
        >
          {feedback.text}
        </div>
      )}

      {/* Search + sample loader */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E7E]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar dossiês por nome, jogador, classe ou origem..."
            className="pl-9"
          />
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            loadSampleAgents();
            showMsg("ok", "2 agentes de exemplo e campanha demo carregados.");
          }}
        >
          <FolderOpen className="h-3.5 w-3.5 text-[#8E8E9E]" />
          Carregar Agentes Exemplo
        </Button>
      </div>

      {filteredAgents.length === 0 ? (
        <Card className="p-12 text-center border-dashed">
          <User className="mx-auto h-8 w-8 text-[#6E6E7E]" />
          <h2 className="mt-3 font-display text-base font-semibold text-[#F4F4F5]">
            Nenhum dossiê encontrado
          </h2>
          <p className="mt-1 text-xs text-[#8E8E9E] max-w-md mx-auto">
            Inicie um novo dossiê de investigador no Wizard ou carregue os 2
            agentes de demonstração.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link href="/agentes/novo">
              <Button variant="primary">
                <Plus className="h-4 w-4" /> Criar Novo Agente
              </Button>
            </Link>
            <Button
              variant="default"
              onClick={() => {
                loadSampleAgents();
                showMsg("ok", "2 agentes exemplo carregados.");
              }}
            >
              <FolderOpen className="h-4 w-4" /> Carregar Exemplos
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredAgents.map((agent) => {
            const cls = getClassById(agent.classId);
            const trilha = allTrails.find(
              (t) =>
                t.id === agent.trilhaId ||
                t.id === normalizeCatalogId(agent.trilhaId)
            );
            const origin =
              getOriginById(agent.originId, homebrew.origins) ??
              BASE_ORIGINS.find((o) => o.id === agent.originId);
            const elemStyle = agent.affinityElement
              ? ELEMENT_STYLES[agent.affinityElement]
              : null;

            return (
              <Card
                key={agent.id}
                className={cn(
                  "group flex flex-col justify-between overflow-hidden rounded-[3px] border-[#292932] bg-[#141418] transition-colors hover:border-[#3E3E4B] border-l-[3px]",
                  elemStyle ? elemStyle.borderLeft : "border-l-[#3E3E4B]"
                )}
              >
                {/* Top dossier stamp bar */}
                <div className="flex items-center justify-between border-b border-[#292932] bg-[#0D0D10] px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  <span className="truncate">{agent.patente}</span>
                  <span className="shrink-0 font-bold text-[#ECECEF]">
                    {agent.classId === "sobrevivente"
                      ? `Estágio ${agent.stage ?? 1}`
                      : `NEX ${agent.nex}%`}
                  </span>
                </div>

                {/* Compact dossier body (no PV/SAN/PE/PD bars) */}
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    {agent.avatar ? (
                      <img
                        src={agent.avatar}
                        alt={agent.name}
                        className="h-12 w-12 rounded-[2px] object-cover border border-[#292932] shrink-0"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[2px] border border-[#292932] bg-[#1B1B21] font-mono text-sm font-bold text-[#ECECEF]">
                        {agent.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/agente/${agent.id}`}
                        className="block truncate font-display text-base font-bold tracking-tight text-[#ECECEF] hover:underline"
                      >
                        {agent.name}
                      </Link>
                      {agent.player?.trim() && (
                        <p className="truncate text-[11px] text-[#6E6E7A]">
                          Jogador: {agent.player}
                        </p>
                      )}
                      <p className="font-mono text-[11px] text-[#9A9AA6] truncate mt-0.5">
                        {cls.name}
                        {trilha ? ` · ${trilha.name}` : ""}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {origin && (
                          <Badge
                            variant="outline"
                            className="rounded-[2px] border-[#292932] bg-[#1B1B21] font-mono text-[10px] leading-none text-[#9A9AA6]"
                          >
                            {origin.name}
                          </Badge>
                        )}
                        {agent.affinityElement && elemStyle && (
                          <span
                            className={cn(
                              "inline-flex items-center rounded-[2px] border px-1.5 py-0.5 font-mono text-[10px] leading-none",
                              elemStyle.badge
                            )}
                          >
                            {agent.affinityElement}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="flex items-center justify-between gap-1 border-t border-[#292932] bg-[#0D0D10] px-3.5 py-2">
                  <Link href={`/agente/${agent.id}`} className="flex-1">
                    <Button variant="default" size="sm" className="w-full">
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} /> Abrir Dossiê
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Duplicar agente"
                    className="text-[#9A9AA6] hover:text-[#ECECEF]"
                    onClick={() => {
                      duplicateAgent(agent.id);
                      showMsg("ok", `Agente "${agent.name}" duplicado.`);
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Exportar JSON"
                    className="text-[#9A9AA6] hover:text-[#ECECEF]"
                    onClick={() => exportAgentToJson(agent)}
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Excluir agente"
                    className="text-[#9A9AA6] hover:text-red-400"
                    onClick={() => {
                      if (
                        window.confirm(
                          `Excluir permanentemente o agente "${agent.name}"?`
                        )
                      ) {
                        deleteAgent(agent.id);
                      }
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
