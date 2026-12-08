"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FolderOpen,
  Plus,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { useAuth } from "@/components/providers/AuthProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { buildLoginUrl } from "@/lib/auth-guard";
import { BASE_ORIGINS } from "@/data/origins";
import { BASE_TRAILS } from "@/data/trails";
import { BASE_RITUALS } from "@/data/rituals";
import { BASE_CLASS_POWERS } from "@/data/classPowers";
import { BASE_GENERAL_POWERS } from "@/data/generalPowers";
import { BASE_PARANORMAL_POWERS } from "@/data/paranormalPowers";
import { getClassById } from "@/data/classes";
import {
  COMMUNITY_ORIGINS,
  COMMUNITY_POWERS,
  COMMUNITY_RITUALS,
  COMMUNITY_TRAILS,
} from "@/data/supplements";
import { BrandLogo } from "@/components/BrandLogo";
import { ElementSymbol } from "@/components/ui/ElementSymbol";
import { SigilText } from "@/components/ui/SigilText";
import { Button, Card } from "@/components/ui/primitives";

export default function LandingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { currentMeta } = useTheme();
  const { agents, campaigns, threats, homebrew, loadSampleAgents } =
    useAppStore();

  const newAgentHref =
    !authLoading && !user
      ? buildLoginUrl({
          redirect: "/agentes/novo",
          motivo: "conta-obrigatoria",
        })
      : "/agentes/novo";

  const latestAgent = useMemo(() => {
    if (!user || agents.length === 0) return null;
    return [...agents].sort((a, b) =>
      (b.updatedAt || "").localeCompare(a.updatedAt || "")
    )[0];
  }, [user, agents]);

  const latestAgentClass = latestAgent
    ? getClassById(latestAgent.classId)
    : null;

  const modules = [
    {
      index: "01",
      title: "Agentes",
      detail: `${agents.length} ${agents.length === 1 ? "ficha salva" : "fichas salvas"}`,
      description:
        "Crie personagens em 5 passos, acompanhe PV/SAN/PE e organize seu inventário tático.",
      href: "/agentes",
      icon: Users,
    },
    {
      index: "02",
      title: "Campanhas & Mestre",
      detail: `${campaigns.length} ${campaigns.length === 1 ? "campanha" : "campanhas"}`,
      description:
        "Conduza combates com iniciativa, rituais sustentados automáticos, pistas e cenas.",
      href: "/campanhas",
      icon: Shield,
    },
    {
      index: "03",
      title: "Compêndio & Bestiário",
      detail: `${threats.length} ameaças indexadas`,
      description:
        "Consulte criaturas, origens, trilhas, poderes, rituais e equipamentos oficiais.",
      href: "/compendio",
      icon: BookOpen,
    },
    {
      index: "04",
      title: "Oficina Homebrew",
      detail: `${
        homebrew.rituals.length +
        homebrew.origins.length +
        (homebrew.trails?.length ?? 0) +
        (homebrew.powers?.length ?? 0)
      } criações próprias`,
      description:
        "Forje rituais, origens, trilhas e itens customizados integrados às suas fichas.",
      href: "/homebrew",
      icon: Sparkles,
    },
  ];

  const stats = [
    {
      label: "Origens",
      value: BASE_ORIGINS.length + COMMUNITY_ORIGINS.length,
      section: "origens",
    },
    {
      label: "Trilhas",
      value: BASE_TRAILS.length + COMMUNITY_TRAILS.length,
      section: "classes",
    },
    {
      label: "Poderes",
      value:
        BASE_CLASS_POWERS.length +
        BASE_GENERAL_POWERS.length +
        BASE_PARANORMAL_POWERS.length +
        COMMUNITY_POWERS.length,
      section: "poderes",
    },
    {
      label: "Rituais",
      value: BASE_RITUALS.length + COMMUNITY_RITUALS.length,
      section: "rituais",
    },
    { label: "Ameaças", value: threats.length, section: "bestiario" },
  ];

  const totalCompendiumRecords = stats.reduce((sum, s) => sum + s.value, 0);

  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14 space-y-10">
        {/* HERO ABERTO EM 2 COLUNAS */}
        <section className="grid gap-8 lg:grid-cols-12 lg:items-center">
          {/* Coluna Esquerda (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Eyebrow técnico */}
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="vera-accent-dot h-2 w-2 rounded-full bg-[#ECECEF] animate-pulse" />
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#9A9AA6]">
                ORDO REALITAS // TERMINAL{" "}
                <span className="text-[#ECECEF] font-semibold">
                  <SigilText text="V.E.R.A." />
                </span>
              </span>
              <span className="vera-accent-tag rounded-[2px] border border-[#292932] bg-[#1B1B21] px-1.5 py-0.5 font-mono text-[10px] leading-none uppercase tracking-wider text-[#9A9AA6]">
                v1.2
              </span>
            </div>

            {/* Título Principal */}
            <h1 className="font-display text-3xl font-bold leading-[1.1] tracking-tight text-[#ECECEF] sm:text-4xl lg:text-5xl">
              Crie fichas, role dados e conduza suas mesas de{" "}
              <span className="vera-hero-gradient-text">Ordem Paranormal.</span>
            </h1>

            {/* Subtítulo */}
            <p className="max-w-xl text-base leading-relaxed text-[#9A9AA6]">
              Organize seus agentes na nuvem, controle combates com o Escudo do
              Mestre e consulte o compêndio completo em um único terminal
              tático.
            </p>

            {/* Barra de Ações */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link href={newAgentHref}>
                <Button
                  variant="primary"
                  size="lg"
                  className="shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.75} />
                  {user && agents.length > 0
                    ? "Novo agente"
                    : "Criar meu primeiro agente"}
                </Button>
              </Link>
              <Link href="/agentes">
                <Button variant="secondary" size="lg">
                  <Users className="h-4 w-4" strokeWidth={1.5} /> Meus agentes
                </Button>
              </Link>
              <Link href="/compendio">
                <Button variant="secondary" size="lg">
                  <BookOpen className="h-4 w-4" strokeWidth={1.5} /> Explorar
                  compêndio
                </Button>
              </Link>
            </div>

            {!authLoading && user && agents.length === 0 && (
              <div>
                <button
                  type="button"
                  onClick={() => {
                    loadSampleAgents();
                    router.push("/agentes");
                  }}
                  className="inline-flex items-center gap-2 rounded-[3px] border border-[#292932] bg-[#1B1B21] px-3 py-1.5 font-mono text-xs text-[#9A9AA6] transition-colors hover:border-[#3E3E4B] hover:text-[#ECECEF]"
                >
                  <FolderOpen className="h-3.5 w-3.5" strokeWidth={1.5} /> Ver
                  fichas de exemplo
                </button>
              </div>
            )}
          </div>

          {/* Coluna Direita (5 cols) — Painel Tático "Dossiê / Acesso Rápido" */}
          <div className="lg:col-span-5">
            <div className="vera-tactical-panel relative rounded-[4px] border border-[#292932] bg-[#141418] p-5 backdrop-blur-xl space-y-4">
              {/* Cantoneiras técnicas discretas nos 4 cantos */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1.5 left-1.5 h-2 w-2 border-t border-l border-[#3E3E4B]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1.5 right-1.5 h-2 w-2 border-t border-r border-[#3E3E4B]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1.5 left-1.5 h-2 w-2 border-b border-l border-[#3E3E4B]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1.5 right-1.5 h-2 w-2 border-b border-r border-[#3E3E4B]"
              />

              {/* Topo do painel: Símbolo oficial real do tema ativo */}
              <div className="flex items-center justify-between gap-3 border-b border-[#292932] pb-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#292932] bg-[#0D0D10]">
                    {currentMeta.element ? (
                      <ElementSymbol
                        element={currentMeta.element}
                        colored
                        className="h-6 w-6"
                      />
                    ) : (
                      <BrandLogo className="h-6 w-6" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#9A9AA6]">
                      SINCRONIA ATIVA
                    </span>
                    <span className="block truncate font-display text-sm font-bold tracking-wide text-[#ECECEF]">
                      {currentMeta.label}
                    </span>
                  </div>
                </div>
                <span className="vera-accent-tag shrink-0 rounded-[2px] border border-[#292932] bg-[#1B1B21] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                  {currentMeta.subtitle}
                </span>
              </div>

              {/* Corpo útil: Continuar Última Ficha OU Onboarding rápido */}
              {latestAgent ? (
                <div className="space-y-3">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#9A9AA6]">
                    Continuar Última Ficha
                  </span>
                  <div className="flex items-center gap-3 rounded-[3px] border border-[#292932] bg-[#0D0D10]/80 p-3">
                    {latestAgent.avatar ? (
                      <img
                        src={latestAgent.avatar}
                        alt={latestAgent.name}
                        className="h-11 w-11 shrink-0 rounded-[2px] border border-[#292932] object-cover"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border border-[#292932] bg-[#1B1B21] font-mono text-xs font-bold text-[#ECECEF]">
                        {latestAgent.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-display text-sm font-bold text-[#ECECEF]">
                        {latestAgent.name}
                      </p>
                      <p className="truncate font-mono text-[11px] text-[#9A9AA6]">
                        {latestAgentClass?.name ?? latestAgent.classId} ·{" "}
                        {latestAgent.classId === "sobrevivente"
                          ? `Estágio ${latestAgent.stage ?? 1}`
                          : `NEX ${latestAgent.nex}%`}
                      </p>
                    </div>
                  </div>
                  <Link href={`/agente/${latestAgent.id}`} className="block">
                    <Button variant="primary" size="sm" className="w-full">
                      Abrir Dossiê <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#9A9AA6]">
                    Acesso Rápido
                  </span>
                  <div className="rounded-[3px] border border-[#292932] bg-[#0D0D10]/70 p-3.5 space-y-1.5">
                    <p className="font-display text-sm font-semibold text-[#ECECEF]">
                      Crie seu primeiro agente em 5 passos
                    </p>
                    <p className="text-xs leading-relaxed text-[#9A9AA6]">
                      Atributos, origem, classe, trilha, perícias e rituais com
                      cálculo automático de PV, SAN, PE e Defesa.
                    </p>
                  </div>
                  <Link href={newAgentHref} className="block">
                    <Button variant="primary" size="sm" className="w-full">
                      <Plus className="h-3.5 w-3.5" /> Iniciar Recrutamento
                    </Button>
                  </Link>
                </div>
              )}

              {/* Rodapé do painel */}
              <div className="flex items-center justify-between border-t border-[#292932] pt-3 font-mono text-[10px] uppercase tracking-wider text-[#6E6E7A]">
                <span>OFICIAL + SUPLEMENTOS</span>
                <span className="text-[#9A9AA6] tabular-nums">
                  {totalCompendiumRecords}+ REGISTROS
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* GRADE PRINCIPAL DE MÓDULOS (VISUAL BENTO POLIDO) */}
        <section
          aria-label="Módulos do sistema"
          className="grid gap-4 sm:grid-cols-2"
        >
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.title}
                href={mod.href}
                className="group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ECECEF] rounded-[4px]"
              >
                <Card className="vera-bento-card flex h-full flex-col justify-between rounded-[4px] border-[#292932] bg-[#141418] p-5">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#292932] bg-[#1B1B21]">
                          <Icon
                            className="vera-accent-icon h-4 w-4 text-[#9A9AA6] group-hover:text-[#ECECEF] transition-colors"
                            strokeWidth={1.5}
                          />
                        </span>
                        <div>
                          <span className="block font-mono text-[10px] tracking-[0.14em] text-[#6E6E7A]">
                            {mod.index}
                          </span>
                          <h2 className="font-display text-base font-semibold text-[#ECECEF] leading-tight">
                            {mod.title}
                          </h2>
                        </div>
                      </div>
                      <ArrowUpRight
                        className="vera-accent-icon h-4 w-4 shrink-0 text-[#6E6E7A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#ECECEF]"
                        strokeWidth={1.5}
                      />
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-[#9A9AA6] line-clamp-2">
                      {mod.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                    <span className="rounded-[2px] border border-[#292932] bg-[#1B1B21] px-2 py-0.5 font-mono text-[10px] text-[#9A9AA6]">
                      {mod.detail}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#ECECEF]">
                      Abrir módulo
                      <ArrowRight
                        className="vera-accent-icon h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                        strokeWidth={1.5}
                      />
                    </span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </section>

        {/* FAIXA "EXPLORE O COMPÊNDIO" — 5 ATALHOS CLICÁVEIS */}
        <section
          aria-label="Conteúdo disponível no compêndio"
          className="rounded-[4px] border border-[#292932] bg-[#141418] p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A9AA6]">
              Explore o compêndio
            </h2>
            <Link
              href="/compendio"
              className="font-mono text-[11px] text-[#9A9AA6] hover:text-[#ECECEF] transition-colors"
            >
              Ver catálogo completo →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {stats.map((stat) => (
              <Link
                key={stat.section}
                href={`/compendio#${stat.section}`}
                className="vera-stat-card group rounded-[3px] border border-[#292932] bg-[#1B1B21] px-3.5 py-3 transition-all duration-200 hover:border-[#3E3E4B] hover:bg-[#22222A]"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                    {stat.label}
                  </span>
                  <ArrowUpRight
                    className="vera-accent-icon h-3.5 w-3.5 opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    strokeWidth={1.75}
                  />
                </div>
                <span className="vera-stat-number mt-1.5 block font-mono text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums text-[#ECECEF]">
                  {stat.value}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
