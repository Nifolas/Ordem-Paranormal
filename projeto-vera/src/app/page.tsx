"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Dices,
  FolderOpen,
  Plus,
  Shield,
  Sparkles,
  Users,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { BASE_ORIGINS } from "@/data/origins";
import { BASE_TRAILS } from "@/data/trails";
import { BASE_RITUALS } from "@/data/rituals";
import { BASE_CLASS_POWERS } from "@/data/classPowers";
import { BASE_GENERAL_POWERS } from "@/data/generalPowers";
import { BASE_PARANORMAL_POWERS } from "@/data/paranormalPowers";
import { BrandLogo } from "@/components/BrandLogo";
import { Button, Card } from "@/components/ui/primitives";

export default function LandingPage() {
  const router = useRouter();
  const {
    agents,
    campaigns,
    threats,
    homebrew,
    loadSampleAgents,
    setQuickRollerOpen,
  } = useAppStore();

  const modules = [
    {
      title: "Agentes",
      detail: `${agents.length} ${agents.length === 1 ? "ficha salva" : "fichas salvas"}`,
      description: "Crie personagens, acompanhe recursos e organize seus equipamentos.",
      href: "/agentes",
      icon: Users,
      color: "text-sky-300 bg-sky-400/10 border-sky-300/25",
    },
    {
      title: "Campanhas & Mestre",
      detail: `${campaigns.length} ${campaigns.length === 1 ? "campanha" : "campanhas"}`,
      description: "Prepare cenas, acompanhe pistas e conduza os encontros da mesa.",
      href: "/campanhas",
      icon: Shield,
      color: "text-amber-300 bg-amber-400/10 border-amber-300/25",
    },
    {
      title: "Compêndio & Bestiário",
      detail: `${threats.length} ameaças para consultar`,
      description: "Explore criaturas, origens, rituais, classes e equipamentos.",
      href: "/compendio",
      icon: BookOpen,
      color: "text-violet-300 bg-violet-400/10 border-violet-300/25",
    },
    {
      title: "Oficina Homebrew",
      detail: `${homebrew.rituals.length + homebrew.origins.length + (homebrew.trails?.length ?? 0) + (homebrew.powers?.length ?? 0)} criações personalizadas`,
      description: "Monte conteúdo próprio e use-o nas fichas e nas sessões.",
      href: "/homebrew",
      icon: Sparkles,
      color: "text-emerald-300 bg-emerald-400/10 border-emerald-300/25",
    },
  ];

  const stats = [
    { label: "Origens", value: BASE_ORIGINS.length, section: "origens", color: "text-sky-300" },
    { label: "Trilhas", value: BASE_TRAILS.length, section: "classes", color: "text-amber-300" },
    { label: "Poderes", value: BASE_CLASS_POWERS.length + BASE_GENERAL_POWERS.length + BASE_PARANORMAL_POWERS.length, section: "poderes", color: "text-violet-300" },
    { label: "Rituais", value: BASE_RITUALS.length, section: "rituais", color: "text-rose-300" },
    { label: "Ameaças", value: threats.length, section: "bestiario", color: "text-emerald-300" },
  ];

  return (
    <div className="min-h-[calc(100vh-3.5rem)]">
      <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:py-14">
        <section className="relative overflow-hidden rounded-2xl border border-indigo-300/20 bg-indigo-500/[0.06] p-6 shadow-xl shadow-black/10 sm:p-10 lg:p-12">
          <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-indigo-400/10 blur-3xl" aria-hidden="true" />
          <div className="relative max-w-3xl space-y-5">
            <div className="flex items-center gap-3">
              <BrandLogo className="h-11 w-11 shrink-0" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display text-2xl font-bold tracking-[0.18em] text-[#F4F4F5] sm:text-3xl">V.E.R.A.</span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-xs text-zinc-300">v1.2</span>
                </div>
                <span className="text-sm text-zinc-300">Vigilância Especial de Registros Anômalos</span>
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-[#F4F4F5] sm:text-4xl lg:text-5xl">
                Crie fichas, role dados e conduza suas mesas de Ordem Paranormal.
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
                Organize seus agentes, prepare campanhas e consulte o compêndio em um só lugar.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/agentes/novo">
                  <Button variant="primary" size="lg" className="bg-indigo-500 text-white border-indigo-400 hover:bg-indigo-400">
                  <Plus className="h-5 w-5" /> {agents.length === 0 ? "Criar meu primeiro agente" : "Novo agente"}
                </Button>
              </Link>
              <Link href="/agentes">
                <Button variant="secondary" size="lg">
                  <Users className="h-4 w-4" /> Meus agentes
                </Button>
              </Link>
              <Link href="/compendio">
                <Button variant="secondary" size="lg">
                  <BookOpen className="h-4 w-4" /> Explorar compêndio
                </Button>
              </Link>
              <Button variant="ghost" size="lg" onClick={() => setQuickRollerOpen(true)}>
                <Dices className="h-4 w-4 text-amber-300" /> Rolar dados
              </Button>
            </div>

            {agents.length === 0 && (
              <button
                type="button"
                onClick={() => { loadSampleAgents(); router.push("/agentes"); }}
                className="inline-flex items-center gap-2 rounded-full border border-slate-500/50 px-3 py-1.5 text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
              >
                <FolderOpen className="h-4 w-4" /> Ver fichas de exemplo
              </button>
            )}
          </div>
        </section>

        <section aria-label="Módulos do sistema" className="mt-8 grid gap-4 sm:grid-cols-2">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link key={mod.title} href={mod.href} className="group focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded-2xl">
                <Card className="vera-clickable-card h-full rounded-2xl p-5 sm:p-6">
                  <div className="flex items-start gap-4">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${mod.color}`}>
                      <Icon className="h-6 w-6" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="font-display text-lg font-bold text-zinc-100 sm:text-xl">{mod.title}</h2>
                        <ArrowUpRight className="h-5 w-5 shrink-0 text-zinc-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-indigo-300" />
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-zinc-300">{mod.description}</p>
                      <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-300">
                        {mod.detail} <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </section>

        <section aria-label="Conteúdo disponível no compêndio" className="mt-8 rounded-2xl border border-slate-500/30 bg-slate-900/20 p-4 sm:p-5">
          <div className="mb-3">
            <h2 className="text-sm font-semibold text-zinc-200">Explore o compêndio</h2>
            <p className="text-sm text-zinc-400">Abra uma seção diretamente:</p>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {stats.map((stat) => (
              <Link key={stat.section} href={`/compendio#${stat.section}`} className="rounded-xl border border-slate-500/30 bg-slate-800/30 px-4 py-3 transition-colors hover:border-indigo-300/40 hover:bg-indigo-400/10">
                <span className="block text-sm text-zinc-300">{stat.label}</span>
                <span className={`mt-1 block font-mono text-2xl font-bold tabular-nums ${stat.color}`}>{stat.value}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
