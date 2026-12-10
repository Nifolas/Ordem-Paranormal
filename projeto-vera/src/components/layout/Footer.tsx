"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { SigilText } from "@/components/ui/SigilText";
import { useAuth } from "@/components/providers/AuthProvider";

const PLATFORM_LINKS = [
  { href: "/agentes", label: "Meus Agentes" },
  { href: "/agentes/novo", label: "Novo Agente" },
  { href: "/campanhas", label: "Campanhas & Escudo" },
  { href: "/documentos", label: "Documentos" },
  { href: "/homebrew", label: "Oficina Homebrew" },
] as const;

const COMPENDIUM_LINKS = [
  { href: "/compendio", label: "Compêndio Geral" },
  { href: "/compendio#guia", label: "Guia do Iniciante" },
  { href: "/compendio#rituais", label: "Grimório de Rituais" },
  { href: "/compendio#equipamentos", label: "Arsenal & Modificações" },
  { href: "/compendio#bestiario", label: "Bestiário" },
  { href: "/ameacas", label: "Ameaças & Relíquias" },
] as const;

export function Footer() {
  const { user, syncStatus } = useAuth();

  const statusMeta =
    !user || syncStatus === "local"
      ? { dot: "bg-zinc-500", label: "Modo Local" }
      : syncStatus === "error"
      ? { dot: "bg-red-500", label: "Nuvem Offline" }
      : syncStatus === "syncing"
      ? { dot: "bg-amber-400 animate-pulse", label: "Sincronizando" }
      : { dot: "bg-emerald-500", label: "Nuvem Operacional" };

  return (
    <footer className="vera-no-print relative z-10 mt-8 sm:mt-12 border-t border-[#292932] bg-[#0D0D10]">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:py-10 sm:px-6">
        <div className="grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-12">
          {/* Coluna 1: Identidade */}
          <div className="col-span-2 space-y-3 lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 group focus-visible:outline-none"
            >
              <BrandLogo className="h-7 w-7 shrink-0" />
              <div className="leading-tight">
                <span className="font-display text-sm font-bold tracking-[0.14em] text-[#F4F4F5]">
                  <SigilText text="V.E.R.A." />
                </span>
                <span className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#838390]">
                  Vigilância Especial de Registros Anômalos
                </span>
              </div>
            </Link>

            <p className="max-w-md text-xs leading-relaxed text-[#9A9AA6]">
              Plataforma tática de dossiês de agentes, rolagem oficial, escudo do
              mestre, bestiário e oficina homebrew compatível com Ordem
              Paranormal RPG v1.2 e suplementos.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#292932] bg-[#141418] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#B4B4BE]">
                <span className={`h-2 w-2 rounded-full ${statusMeta.dot}`} />
                {statusMeta.label}
              </span>
              <span className="inline-flex items-center gap-1 rounded-[3px] border border-[#292932] bg-[#141418] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#838390]">
                <ShieldCheck className="h-3 w-3" />
                Regras v1.2
              </span>
            </div>
          </div>

          {/* Coluna 2: Plataforma */}
          <div className="space-y-2.5 lg:col-span-3">
            <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#838390]">
              Plataforma
            </h3>
            <ul className="space-y-1.5">
              {PLATFORM_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block py-0.5 text-xs text-[#B4B4BE] hover:text-[#F4F4F5] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Coluna 3: Acervo & Regras */}
          <div className="space-y-2.5 lg:col-span-2">
            <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#838390]">
              Acervo
            </h3>
            <ul className="space-y-1.5">
              {COMPENDIUM_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block py-0.5 text-xs text-[#B4B4BE] hover:text-[#F4F4F5] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Coluna 4: Conta */}
          <div className="col-span-2 sm:col-span-1 space-y-2.5 lg:col-span-2">
            <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#838390]">
              Acesso
            </h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href={user ? "/conta" : "/login"}
                  className="text-xs text-[#B4B4BE] hover:text-[#F4F4F5] transition-colors"
                >
                  {user ? "Minha Conta" : "Entrar / Criar Conta"}
                </Link>
              </li>
              <li>
                <Link
                  href="/compendio#guia"
                  className="text-xs text-[#B4B4BE] hover:text-[#F4F4F5] transition-colors"
                >
                  Como Jogar
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Barra inferior de créditos / aviso legal */}
        <div className="mt-8 flex flex-col gap-2 border-t border-[#292932] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[11px] text-[#838390]">
            © {new Date().getFullYear()} V.E.R.A. · Projeto independente de fã para fã.
          </p>
          <p className="text-[11px] text-[#838390]">
            Ordem Paranormal RPG é propriedade de Cellbit e Jambô Editora. Uso não comercial.
          </p>
        </div>
      </div>
    </footer>
  );
}
