"use client";

import React from "react";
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
import { buildLoginUrl } from "@/lib/auth-guard";
import { BASE_ORIGINS } from "@/data/origins";
import { BASE_TRAILS } from "@/data/trails";
import { BASE_RITUALS } from "@/data/rituals";
import { BASE_CLASS_POWERS } from "@/data/classPowers";
import { BASE_GENERAL_POWERS } from "@/data/generalPowers";
import { BASE_PARANORMAL_POWERS } from "@/data/paranormalPowers";
import {
  COMMUNITY_ORIGINS,
  COMMUNITY_POWERS,
  COMMUNITY_RITUALS,
  COMMUNITY_TRAILS,
} from "@/data/supplements";
import { BrandLogo } from "@/components/BrandLogo";
import { Button, Card } from "@/components/ui/primitives";

export default function LandingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const {
    agents,
    campaigns,
    threats,
    homebrew,
    loadSampleAgents,
  } = useAppStore();

  const newAgentHref =
    !authLoading && !user
      ? buildLoginUrl({
          redirect: "/agentes/novo",
          motivo: "conta-obrigatoria",
        })
      : "/agentes/novo";

  const modules = [
    {
      title: "Agentes",
      detail: `${agents.length} ${agents.length === 1 ? "ficha salva" : "fichas salvas"}`,
      description: "Crie personagens, acompanhe recursos e organize seus equipamentos.",
      href: "/agentes",
      icon: Users,
    },
    {
      title: "Campanhas & Mestre",
      detail: `${campaigns.length} ${campaigns.length === 1 ? "campanha" : "campanhas"}`,
      description: "Prepare cenas, acompanhe pistas e conduza os encontros da mesa.",
      href: "/campanhas",
      icon: Shield,
    },
    {
      title: "Compêndio & Bestiário",
      detail: `${threats.length} ameaças para consultar`,
      description: "Explore criaturas, origens, rituais, classes e equipamentos.",
      href: "/compendio",
      icon: BookOpen,
    },
    {
      title: "Oficina Homebrew",
      detail: `${homebrew.rituals.length + homebrew.origins.length + (homebrew.trails?.length ?? 0) + (homebrew.powers?.length ?? 0)} criações personalizadas`,
      description: "Monte conteúdo próprio e use-o nas fichas e nas sessões.",
      href: "/homebrew",
      icon: Sparkles,
    },
  ];

  const stats = [
    { label: "Origens", value: BASE_ORIGINS.length + COMMUNITY_ORIGINS.length, section: "origens" },
    { label: "Trilhas", value: BASE_TRAILS.length + COMMUNITY_TRAILS.length, section: "classes" },
    {
      label: "Poderes",
      value:
        BASE_CLASS_POWERS.length +
        BASE_GENERAL_POWERS.length +
        BASE_PARANORMAL_POWERS.length +
        COMMUNITY_POWERS.length,
      section: "poderes",
    },
    { label: "Rituais", value: BASE_RITUALS.length + COMMUNITY_RITUALS.length, section: "rituais" },
    { label: "Ameaças", value: threats.length, section: "bestiario" },
  ];

  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:py-14">
        <section className="relative overflow-hidden rounded-[3px] border border-[#292932] bg-[#141418] p-6 sm:p-10 lg:p-12">
          <div className="relative max-w-3xl space-y-5">
            <div className="flex items-center gap-3">
              <BrandLogo className="h-11 w-11 shrink-0" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-2xl font-bold tracking-[0.18em] text-[#ECECEF] sm:text-3xl">V.E.R.A.</span>
                  <span className="rounded-[2px] border border-[#292932] bg-[#1B1B21] px-1.5 py-0.5 font-mono text-[10px] leading-none uppercase tracking-wider text-[#9A9AA6]">v1.2</span>
                </div>
                <span className="font-mono text-xs text-[#9A9AA6]">Vigilância Especial de Registros Anômalos</span>
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-[#ECECEF] sm:text-4xl lg:text-5xl">
                Crie fichas, role dados e conduza suas mesas de Ordem Paranormal.
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-[#9A9AA6]">
                Organize seus agentes, prepare campanhas e consulte o compêndio completo em um só lugar.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link href={newAgentHref}>
                <Button variant="primary" size="lg">
                  <Plus className="h-4 w-4" strokeWidth={1.75} /> {user && agents.length > 0 ? "Novo agente" : "Criar meu primeiro agente"}
                </Button>
              </Link>
              <Link href="/agentes">
                <Button variant="secondary" size="lg">
                  <Users className="h-4 w-4" strokeWidth={1.5} /> Meus agentes
                </Button>
              </Link>
              <Link href="/compendio">
                <Button variant="secondary" size="lg">
                  <BookOpen className="h-4 w-4" strokeWidth={1.5} /> Explorar compêndio
                </Button>
              </Link>
            </div>

            {!authLoading && user && agents.length === 0 && (
              <button
                type="button"
                onClick={() => { loadSampleAgents(); router.push("/agentes"); }}
                className="inline-flex items-center gap-2 rounded-[3px] border border-[#292932] bg-[#1B1B21] px-3 py-1.5 font-mono text-xs text-[#9A9AA6] transition-colors hover:border-[#3E3E4B] hover:text-[#ECECEF]"
              >
                <FolderOpen className="h-3.5 w-3.5" strokeWidth={1.5} /> Ver fichas de exemplo
              </button>
            )}
          </div>
        </section>

        <section aria-label="Módulos do sistema" className="mt-6 grid gap-3.5 sm:grid-cols-2">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link key={mod.title} href={mod.href} className="group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ECECEF] rounded-[3px]">
                <Card className="h-full rounded-[3px] border-[#292932] bg-[#141418] p-5 transition-colors hover:border-[#3E3E4B] hover:bg-[#191920]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-[#9A9AA6] group-hover:text-[#ECECEF] transition-colors" strokeWidth={1.5} />
                      <h2 className="font-display text-base font-bold text-[#ECECEF]">{mod.title}</h2>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#6E6E7A] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#ECECEF]" strokeWidth={1.5} />
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#9A9AA6]">{mod.description}</p>
                  <div className="mt-3.5 inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#ECECEF]">
                    {mod.detail} <ArrowRight className="h-3.5 w-3.5 text-[#9A9AA6]" strokeWidth={1.5} />
                  </div>
                </Card>
              </Link>
            );
          })}
        </section>

        <section aria-label="Conteúdo disponível no compêndio" className="mt-6 rounded-[3px] border border-[#292932] bg-[#141418] p-4 sm:p-5">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9A9AA6]">
              Explore o compêndio
            </h2>
            <span className="text-xs text-[#6E6E7A]">Oficial + Suplementos</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {stats.map((stat) => (
              <Link key={stat.section} href={`/compendio#${stat.section}`} className="rounded-[3px] border border-[#292932] bg-[#1B1B21] px-3.5 py-3 transition-colors hover:border-[#3E3E4B] hover:bg-[#22222A]">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">{stat.label}</span>
                <span className="mt-1 block font-mono text-2xl font-bold tabular-nums text-[#ECECEF]">{stat.value}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
