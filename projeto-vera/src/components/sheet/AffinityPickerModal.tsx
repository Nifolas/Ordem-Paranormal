"use client";

import React from "react";
import { Check, Sparkles, X } from "lucide-react";
import type { ParanormalElement } from "@/types/ordem";
import { Modal, Button } from "@/components/ui/primitives";
import { ElementSymbol } from "@/components/ui/ElementSymbol";
import { cn } from "@/lib/utils";

interface AffinityMeta {
  element: ParanormalElement;
  subtitle: string;
  description: string;
  accentBorder: string;
  accentBg: string;
  accentText: string;
}

const AFFINITY_ELEMENTS: AffinityMeta[] = [
  {
    element: "Sangue",
    subtitle: "Sentimento · Dor · Obsessão",
    description:
      "Intensifica emoções, força brutal e resiliência física. Resistente a Conhecimento, vulnerável a Morte.",
    accentBorder: "border-red-500/50 hover:border-red-400",
    accentBg: "bg-red-500/10",
    accentText: "text-red-400",
  },
  {
    element: "Morte",
    subtitle: "Tempo · Entropia · Espiral",
    description:
      "Distorce a percepção temporal e consome energia vital. Resistente a Sangue, vulnerável a Energia.",
    accentBorder: "border-zinc-300/45 hover:border-zinc-200",
    accentBg: "bg-zinc-200/10",
    accentText: "text-zinc-200",
  },
  {
    element: "Conhecimento",
    subtitle: "Razão · Sigilos · Equilíbrio",
    description:
      "Expande a mente, percepção e domínio de sigilos ocultos. Resistente a Energia, vulnerável a Sangue.",
    accentBorder: "border-amber-400/50 hover:border-amber-300",
    accentBg: "bg-amber-400/10",
    accentText: "text-amber-300",
  },
  {
    element: "Energia",
    subtitle: "Caos · Transformação · Acaso",
    description:
      "Canaliza forças instáveis, eletricidade, plasma e improbabilidade. Resistente a Morte, vulnerável a Conhecimento.",
    accentBorder: "border-purple-500/50 hover:border-purple-400",
    accentBg: "bg-purple-500/10",
    accentText: "text-purple-300",
  },
  {
    element: "Medo",
    subtitle: "Infinito · Desconhecido · Origem",
    description:
      "A entidade primordial que conecta todos os elementos e distorce a membrana da Realidade.",
    accentBorder: "border-cyan-400/45 hover:border-cyan-300",
    accentBg: "bg-cyan-400/10",
    accentText: "text-cyan-300",
  },
];

export function AffinityPickerModal({
  open,
  onClose,
  currentElement,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  currentElement?: ParanormalElement;
  onSelect: (element: ParanormalElement | undefined) => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Elemento de Afinidade (NEX 50%+)"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        <p className="text-xs leading-relaxed text-[var(--text-body)]">
          Ao atingir <strong className="font-mono text-[var(--text-primary)]">NEX 50%</strong>, o agente se conecta de forma definitiva a uma Entidade do Outro Lado, desbloqueando a versão de <strong>Afinidade</strong> dos poderes paranormais daquele elemento e marcando seu dossiê.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {AFFINITY_ELEMENTS.map((item) => {
            const isSelected = currentElement === item.element;
            return (
              <button
                key={item.element}
                type="button"
                onClick={() => {
                  onSelect(item.element);
                  onClose();
                }}
                className={cn(
                  "group relative flex items-start gap-3 rounded-[3px] border p-3.5 text-left transition-all",
                  isSelected
                    ? cn(item.accentBorder, item.accentBg, "ring-1 ring-inset ring-white/15")
                    : "border-[var(--border-subtle)] bg-[var(--bg-base)] hover:bg-[var(--bg-elevated)] hover:border-[var(--border-hover)]"
                )}
              >
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-[3px] border border-[var(--border-subtle)] bg-[var(--bg-card)] transition-transform group-hover:scale-105",
                    isSelected && item.accentBorder
                  )}
                >
                  <ElementSymbol
                    element={item.element}
                    colored
                    className="h-8 w-8"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "font-display text-sm font-bold uppercase tracking-wider",
                        isSelected ? item.accentText : "text-[var(--text-primary)]"
                      )}
                    >
                      {item.element}
                    </span>
                    {isSelected && (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-[3px] border px-1.5 py-0.5 font-mono text-[10px] uppercase",
                          item.accentBorder,
                          item.accentText
                        )}
                      >
                        <Check className="h-3 w-3" /> Ativa
                      </span>
                    )}
                  </div>

                  <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    {item.subtitle}
                  </p>

                  <p className="text-xs leading-relaxed text-[var(--text-body)]">
                    {item.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
          {currentElement ? (
            <button
              type="button"
              onClick={() => {
                onSelect(undefined);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-[3px] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-muted)] transition-colors hover:bg-red-500/10 hover:text-red-400"
            >
              <X className="h-3.5 w-3.5" /> Remover afinidade
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              <Sparkles className="h-3 w-3" /> Pode ser alterada a qualquer momento
            </span>
          )}

          <Button size="sm" variant="outline" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
