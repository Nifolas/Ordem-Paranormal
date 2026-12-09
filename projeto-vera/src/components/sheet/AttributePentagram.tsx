"use client";

import React, { useState } from "react";
import { Check, Edit3 } from "lucide-react";
import type { AttributeKey } from "@/types/ordem";
import { cn } from "@/lib/utils";

interface AttributeNode {
  key: AttributeKey;
  label: string;
  left: string;
  top: string;
}

/**
 * Coordenadas calibradas sobre os 5 anéis externos do Símbolo oficial do Outro Lado
 * (`public/symbols/geral/outro-lado.png` / `outro-lado-preto.png`), deixando os anéis
 * de sigilos ao redor de cada atributo totalmente visíveis.
 */
const NODES: AttributeNode[] = [
  { key: "AGI", label: "AGILIDADE", left: "50%", top: "14.2%" },
  { key: "FOR", label: "FORÇA", left: "13.5%", top: "42.6%" },
  { key: "INT", label: "INTELECTO", left: "86.5%", top: "42.6%" },
  { key: "PRE", label: "PRESENÇA", left: "28.5%", top: "85.4%" },
  { key: "VIG", label: "VIGOR", left: "71.5%", top: "85.4%" },
];

export function AttributePentagram({
  attributes,
  onRollAttribute,
  onChangeAttribute,
  footer,
}: {
  attributes: Record<AttributeKey, number>;
  onRollAttribute: (key: AttributeKey) => void;
  onChangeAttribute: (key: AttributeKey, value: number) => void;
  footer?: React.ReactNode;
}) {
  const [editing, setEditing] = useState(false);

  return (
    <div className="rounded-[3px] border border-[#292932] bg-[#141418] p-4">
      <div className="flex items-center justify-between border-b border-[#292932] pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <span className="font-display text-xs font-bold uppercase tracking-wider text-zinc-100">
            Atributos
          </span>
          <span className="text-[11px] text-zinc-400">
            {editing ? "Modo edição" : "Clique para rolar"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className={cn(
            "inline-flex items-center gap-1 rounded-[3px] px-2.5 py-1 text-xs font-medium transition-colors border",
            editing
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : "border-[#292932] bg-[#1B1B21] text-zinc-400 hover:text-zinc-100 hover:border-[#3E3E4B]"
          )}
        >
          {editing ? (
            <>
              <Check className="h-3 w-3" /> Concluir
            </>
          ) : (
            <>
              <Edit3 className="h-3 w-3" /> Editar
            </>
          )}
        </button>
      </div>

      {/* Pentagrama C.R.I.S. com o Símbolo oficial do Outro Lado */}
      <div className="relative mx-auto w-full max-w-[248px] sm:max-w-[290px] aspect-square select-none my-1">
        {/* Versão Clara (traços brancos) para temas escuros e elementais */}
        <img
          src="/symbols/geral/outro-lado.png"
          alt="Símbolo do Outro Lado"
          draggable={false}
          className="vera-theme-dark-image vera-outro-lado-img pointer-events-none absolute inset-0 h-full w-full object-contain opacity-90"
        />
        {/* Versão Escura (traços grafite/preto) para o Modo Claro */}
        <img
          src="/symbols/geral/outro-lado-preto.png"
          alt="Símbolo do Outro Lado"
          draggable={false}
          className="vera-theme-light-image pointer-events-none absolute inset-0 h-full w-full object-contain opacity-85"
        />

        {NODES.map((node) => {
          const val = attributes[node.key];

          return (
            <div
              key={node.key}
              style={{ left: node.left, top: node.top }}
              className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
            >
              {editing ? (
                <div className="vera-attr-circle flex h-[60px] w-[60px] sm:h-[68px] sm:w-[68px] flex-col items-center justify-center rounded-full border-2 border-[#ECECEF] bg-[#0D0D10] shadow-lg">
                  <span className="font-mono text-[9px] font-bold tracking-wider text-[#9A9AA6]">
                    {node.key}
                  </span>
                  <div className="flex items-center gap-0.5 my-0.5">
                    <button
                      type="button"
                      onClick={() =>
                        onChangeAttribute(node.key, Math.max(0, val - 1))
                      }
                      className="flex h-5 w-5 items-center justify-center rounded-full border border-[#3E3E4B] bg-[#1B1B21] font-mono text-xs font-bold text-[#ECECEF] hover:border-[#ECECEF]"
                      aria-label={`Diminuir ${node.label}`}
                    >
                      -
                    </button>
                    <span className="w-5 text-center font-mono text-lg font-bold text-[#ECECEF] tabular-nums leading-none">
                      {val}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeAttribute(node.key, Math.min(10, val + 1))
                      }
                      className="flex h-5 w-5 items-center justify-center rounded-full border border-[#3E3E4B] bg-[#1B1B21] font-mono text-xs font-bold text-[#ECECEF] hover:border-[#ECECEF]"
                      aria-label={`Aumentar ${node.label}`}
                    >
                      +
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onRollAttribute(node.key)}
                  title={`Clique para rolar ${node.label} (${
                    val > 0 ? `${val}d20 maior` : `${2 + Math.abs(val)}d20 menor`
                  })`}
                  className="vera-attr-circle group flex h-[58px] w-[58px] sm:h-[66px] sm:w-[66px] cursor-pointer flex-col items-center justify-center rounded-full border border-[#3E3E4B] bg-[#0D0D10] transition-all duration-200 hover:scale-105 focus:outline-none"
                >
                  <span className="font-mono text-xl sm:text-2xl font-bold leading-none text-[#ECECEF] tabular-nums tracking-tight">
                    {val}
                  </span>
                  <span className="mt-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#9A9AA6] group-hover:text-[#ECECEF] leading-none">
                    {node.key}
                  </span>
                </button>
              )}
            </div>
          );
        })}
      </div>

      {footer && (
        <div className="mt-4 pt-3 border-t border-[#292932]">{footer}</div>
      )}
    </div>
  );
}
