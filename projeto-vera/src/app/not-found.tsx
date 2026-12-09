import Link from "next/link";
import { AlertTriangle, ArrowLeft, BookOpen, Users } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-4 py-16">
      <Card className="w-full p-8 sm:p-10 space-y-6 border-l-[3px] border-l-red-500/70">
        <div className="flex items-center justify-between gap-2 border-b border-[#292932] pb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[#838390]">
          <span>PROTOCOLO V.E.R.A. // ERRO 404</span>
          <span className="rounded-[2px] border border-red-500/40 bg-red-500/10 px-2 py-0.5 text-red-400">
            REGISTRO EXPURGADO
          </span>
        </div>

        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[3px] border border-red-500/35 bg-red-500/10 text-red-400">
            <AlertTriangle className="h-6 w-6" strokeWidth={1.5} />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#F4F4F5]">
              Arquivo não encontrado nos registros
            </h1>
            <p className="text-sm leading-relaxed text-[#9A9AA6]">
              O dossiê ou endereço solicitado não existe, foi movido ou nunca
              foi catalogado pela Ordo Realitas. Verifique o link ou retorne a
              uma área operacional segura.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          <Link href="/">
            <Button variant="primary" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              Voltar ao Início
            </Button>
          </Link>
          <Link href="/agentes">
            <Button variant="outline" size="sm">
              <Users className="h-3.5 w-3.5" />
              Meus Agentes
            </Button>
          </Link>
          <Link href="/compendio">
            <Button variant="outline" size="sm">
              <BookOpen className="h-3.5 w-3.5" />
              Abrir Compêndio
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
