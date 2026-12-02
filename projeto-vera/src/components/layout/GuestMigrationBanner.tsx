"use client";

import React from "react";
import { Upload, X } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/primitives";

export function GuestMigrationBanner() {
  const { pendingGuestImport, importGuestData, dismissGuestImport } = useAuth();

  if (!pendingGuestImport) return null;

  const parts: string[] = [];
  if (pendingGuestImport.agentCount > 0) {
    parts.push(
      `${pendingGuestImport.agentCount} ${
        pendingGuestImport.agentCount === 1 ? "ficha local" : "fichas locais"
      }`
    );
  }
  if (pendingGuestImport.campaignCount > 0) {
    parts.push(
      `${pendingGuestImport.campaignCount} ${
        pendingGuestImport.campaignCount === 1 ? "campanha local" : "campanhas locais"
      }`
    );
  }

  return (
    <div className="border-b border-[#292932] bg-[#141418]">
      <div className="mx-auto flex max-w-[1680px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-2.5 text-xs text-[#ECECEF]">
          <Upload className="h-3.5 w-3.5 shrink-0 text-[#9A9AA6]" strokeWidth={1.5} />
          <span>
            Encontramos <strong>{parts.join(" e ")}</strong> criadas antes do
            login neste navegador. Deseja importar para sua conta?
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="primary" size="xs" onClick={importGuestData}>
            Importar para minha conta
          </Button>
          <button
            type="button"
            onClick={dismissGuestImport}
            className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#292932] text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF] transition-colors"
            aria-label="Dispensar aviso de importação"
            title="Manter separado"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
