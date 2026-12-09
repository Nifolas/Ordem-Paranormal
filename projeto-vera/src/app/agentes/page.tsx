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
import { cn } from "@/lib/utils";
import { ElementSymbol } from "@/components/ui/ElementSymbol";
import { SigilText } from "@/components/ui/SigilText";
import { SkeletonCard } from "@/components/ui/SkeletonCard";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import type { ParanormalElement, Patente } from "@/types/ordem";

const PATENTE_STRIP_STYLE: Record<Patente, { bar: string; text: string }> = {
  Recruta: { bar: "bg-[#71717A]", text: "text-[#A1A1AA]" },
  Operador: { bar: "bg-[#94A3B8]", text: "text-slate-300" },
  "Agente Especial": { bar: "bg-[#D97706]", text: "text-amber-400" },
  "Oficial de Operações": { bar: "bg-[#E2E8F0]", text: "text-slate-100" },
  "Agente de Elite": { bar: "bg-[#FACC15]", text: "text-yellow-300" },
};

type AffinityKey = "sangue" | "morte" | "conhecimento" | "energia" | "medo";

const AFFINITY_CARD_STYLES: Record<
  AffinityKey,
  {
    sideBarBg: string;
    symbolDropShadow: string;
    avatarRing: string;
  }
> = {
  sangue: {
    sideBarBg: "linear-gradient(180deg, #ef4444, #dc2626)",
    symbolDropShadow: "drop-shadow(0 0 18px rgba(239, 68, 68, 0.55))",
    avatarRing: "border-red-500/65 shadow-[0_0_14px_-4px_rgba(239,68,68,0.5)]",
  },
  morte: {
    sideBarBg: "linear-gradient(180deg, #f4f4f5, #a1a1aa)",
    symbolDropShadow: "drop-shadow(0 0 16px rgba(255, 255, 255, 0.38))",
    avatarRing: "border-zinc-200/65 shadow-[0_0_14px_-4px_rgba(244,244,245,0.42)]",
  },
  conhecimento: {
    sideBarBg: "linear-gradient(180deg, #facc15, #d97706)",
    symbolDropShadow: "drop-shadow(0 0 18px rgba(250, 204, 21, 0.55))",
    avatarRing: "border-yellow-400/65 shadow-[0_0_14px_-4px_rgba(250,204,21,0.48)]",
  },
  energia: {
    sideBarBg: "linear-gradient(180deg, #a855f7, #22d3ee)",
    symbolDropShadow: "drop-shadow(0 0 18px rgba(168, 85, 247, 0.58))",
    avatarRing: "border-purple-400/65 shadow-[0_0_14px_-4px_rgba(168,85,247,0.5)]",
  },
  medo: {
    sideBarBg: "linear-gradient(180deg, #67e8f9, #94a3b8)",
    symbolDropShadow: "drop-shadow(0 0 18px rgba(103, 232, 249, 0.55))",
    avatarRing: "border-cyan-300/65 shadow-[0_0_14px_-4px_rgba(103,232,249,0.45)]",
  },
};

function getAffinityKey(el?: ParanormalElement): AffinityKey | null {
  if (!el) return null;
  const norm = el.toLowerCase();
  if (
    norm === "sangue" ||
    norm === "morte" ||
    norm === "conhecimento" ||
    norm === "energia" ||
    norm === "medo"
  ) {
    return norm;
  }
  return null;
}

export default function AgentesPage() {
  const router = useRouter();
  const { user, loading: authLoading, ensureAgentLoaded } = useAuth();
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <SkeletonCard key={idx} variant="agent" />
          ))}
        </div>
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
        <Card className="p-10 sm:p-12 text-center border-dashed border-[#292932] bg-[#141418] space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[3px] border border-[#292932] bg-[#1B1B21] text-[#9A9AA6]">
            <User className="h-5 w-5" strokeWidth={1.5} />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-base font-bold text-[#F4F4F5]">
              {agents.length === 0
                ? "Nenhum agente registrado ainda"
                : "Nenhum dossiê encontrado para a busca"}
            </h2>
            <p className="text-xs text-[#8E8E9E] max-w-md mx-auto">
              Crie sua primeira credencial no Wizard de Agente ou carregue os 2 dossiês de demonstração.
            </p>
          </div>
          <div className="pt-2 flex flex-wrap justify-center gap-2.5">
            <Link href="/agentes/novo">
              <Button variant="primary">
                <Plus className="h-4 w-4" /> Criar Primeiro Agente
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
          {filteredAgents.map((agent, idx) => {
            const cls = getClassById(agent.classId);
            const trilha = allTrails.find(
              (t) =>
                t.id === agent.trilhaId ||
                t.id === normalizeCatalogId(agent.trilhaId)
            );
            const origin =
              getOriginById(agent.originId, homebrew.origins) ??
              BASE_ORIGINS.find((o) => o.id === agent.originId);
            const affinityKey = getAffinityKey(agent.affinityElement);
            const affinityStyle = affinityKey
              ? AFFINITY_CARD_STYLES[affinityKey]
              : null;
            const patenteStyle =
              PATENTE_STRIP_STYLE[agent.patente] ?? PATENTE_STRIP_STYLE.Recruta;
            const docCode = `DOC-${String(idx + 1).padStart(2, "0")}`;

            const handlePrefetch = () => {
              if (agent.cloudStub) {
                void ensureAgentLoaded(agent.id);
              }
            };

            return (
              <Card
                key={agent.id}
                data-affinity={affinityKey ?? undefined}
                onMouseEnter={handlePrefetch}
                onPointerDown={handlePrefetch}
                onFocus={handlePrefetch}
                className={cn(
                  "group relative flex flex-col justify-between overflow-hidden rounded-[3px] border bg-[#141418] transition-all duration-200",
                  affinityKey
                    ? "vera-agent-card-affinity"
                    : "border-[#292932] hover:border-[var(--border-hover)]"
                )}
              >
                {/* Barra lateral esquerda luminosa de 3px na cor da Afinidade */}
                {affinityStyle && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-0 bottom-0 z-20 w-[3px]"
                    style={{ background: affinityStyle.sideBarBg }}
                  />
                )}

                {/* Micro-carimbo de Dossiê limpo (sem ícone minúsculo espremido) */}
                <div className="relative z-10 flex items-center justify-between gap-2 border-b border-[#292932] bg-[#0D0D10]/90 px-4 py-2 font-mono text-[10px] uppercase tracking-wider">
                  <span className="truncate text-[#8E8E9E]">
                    {docCode} <span className="opacity-50">//</span> ATIVO
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={cn("font-semibold", patenteStyle.text)}>
                      {agent.patente}
                    </span>
                    <span className="text-[#6E6E7A]">·</span>
                    <span className="font-bold text-[#ECECEF] tabular-nums">
                      {agent.classId === "sobrevivente"
                        ? `EST ${agent.stage ?? 1}`
                        : `NEX ${agent.nex}%`}
                    </span>
                  </div>
                </div>

                {/* Corpo da Credencial com Aura Direcional + Emblema Elemental Grande */}
                <div
                  className="relative flex-1 overflow-hidden p-4"
                  style={
                    affinityKey
                      ? { backgroundImage: "var(--aff-aura)" }
                      : undefined
                  }
                >
                  {/* Emblema Elemental Grande no lado direito */}
                  {agent.affinityElement && affinityStyle && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute -right-3 top-1/2 -translate-y-1/2 z-0 h-28 w-28 sm:h-32 sm:w-32 opacity-[0.28] transition-all duration-300 group-hover:opacity-[0.46] group-hover:scale-105"
                      style={{ filter: affinityStyle.symbolDropShadow }}
                    >
                      <ElementSymbol
                        element={agent.affinityElement}
                        colored
                        className="h-full w-full"
                      />
                    </div>
                  )}

                  <div
                    className={cn(
                      "relative z-10 flex items-start gap-3.5",
                      affinityKey && "pr-14 sm:pr-20"
                    )}
                  >
                    <div
                      className={cn(
                        "relative h-14 w-14 shrink-0 overflow-hidden rounded-[3px] border bg-[#1B1B21] transition-shadow duration-200",
                        affinityStyle
                          ? affinityStyle.avatarRing
                          : "border-[#292932]"
                      )}
                    >
                      {agent.avatar ? (
                        <>
                          <img
                            src={agent.avatar}
                            alt={agent.name}
                            className="h-full w-full object-cover"
                          />
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-black/65 to-transparent"
                          />
                        </>
                      ) : (
                        <UserAvatar
                          src={null}
                          alt={agent.name}
                          shape="rounded"
                          className="h-full w-full border-0"
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/agente/${agent.id}`}
                        className="block truncate font-display text-base font-bold tracking-tight text-[#ECECEF] hover:underline"
                      >
                        {agent.name}
                      </Link>
                      {agent.player?.trim() && (
                        <p className="truncate text-[11px] text-[#8E8E9E]">
                          Jogador: {agent.player}
                        </p>
                      )}
                      <p className="font-mono text-[11px] text-[#B4B4BE] truncate mt-0.5">
                        {cls.name}
                        {trilha ? ` · ${trilha.name}` : ""}
                      </p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        {origin && (
                          <Badge
                            variant="outline"
                            className="rounded-[2px] border-[#292932] bg-[#1B1B21] font-mono text-[10px] leading-none text-[#B4B4BE]"
                          >
                            {origin.name}
                          </Badge>
                        )}
                        {agent.affinityElement && affinityKey && (
                          <span className="vera-affinity-badge inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider leading-none">
                            <ElementSymbol
                              element={agent.affinityElement}
                              colored
                              className="h-3.5 w-3.5 shrink-0"
                            />
                            <span>AFINIDADE · {agent.affinityElement}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="relative z-10 flex items-center justify-between gap-1 border-t border-[#292932] bg-[#0D0D10]/90 px-3.5 py-2">
                  <Link href={`/agente/${agent.id}`} className="flex-1">
                    <Button
                      variant="default"
                      size="sm"
                      className={cn(
                        "w-full",
                        affinityKey && "vera-affinity-dossier-btn"
                      )}
                    >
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
