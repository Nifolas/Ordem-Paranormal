"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertOctagon, Home, RotateCcw } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[V.E.R.A. Error Boundary]", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-4 py-16">
      <Card className="w-full p-8 sm:p-10 space-y-6 border-l-[3px] border-l-amber-400/80">
        <div className="flex items-center justify-between gap-2 border-b border-[#292932] pb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[#838390]">
          <span>ANOMALIA DE SISTEMA // V.E.R.A.</span>
          {error.digest && (
            <span className="text-[#9A9AA6]">ID: {error.digest}</span>
          )}
        </div>

        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[3px] border border-amber-500/40 bg-amber-500/10 text-amber-300">
            <AlertOctagon className="h-6 w-6" strokeWidth={1.5} />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#F4F4F5]">
              Interferência inesperada detectada
            </h1>
            <p className="text-sm leading-relaxed text-[#9A9AA6]">
              Ocorreu uma falha ao renderizar este módulo. Seus dados salvos na
              nuvem e no navegador permanecem intactos.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          <Button variant="primary" size="sm" onClick={() => reset()}>
            <RotateCcw className="h-3.5 w-3.5" />
            Tentar novamente
          </Button>
          <Link href="/">
            <Button variant="outline" size="sm">
              <Home className="h-3.5 w-3.5" />
              Voltar ao Início
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
