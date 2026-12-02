"use client";

import React, { useMemo, useState } from "react";
import {
  Clock,
  Flame,
  Plus,
  Power,
  Search,
  Trash2,
  Zap,
} from "lucide-react";
import type {
  ActiveCombatRitual,
  Agent,
  AgentRitual,
  InitiativeEntry,
  ParanormalElement,
} from "@/types/ordem";
import { BASE_RITUALS } from "@/data/rituals";
import { COMMUNITY_RITUALS } from "@/data/supplements";
import { CANONICAL_ELEMENTS, sortRitualsCanonically } from "@/lib/element-order";
import { ElementSymbol } from "@/components/ui/ElementSymbol";
import { Button, Card, Input, Modal } from "@/components/ui/primitives";
import { cn, ELEMENT_STYLES, generateId } from "@/lib/utils";

interface ActiveCombatRitualsPanelProps {
  initiative: InitiativeEntry[];
  activeTurnIndex: number;
  round: number;
  partyAgents: Agent[];
  activeRituals: ActiveCombatRitual[];
  lastTurnNotices: string[];
  onDismissNotices: () => void;
  onAddRitual: (ritual: ActiveCombatRitual) => void;
  onToggleRitual: (id: string) => void;
  onRemoveRitual: (id: string) => void;
  onClearInactive: () => void;
}

function inferDurationFromText(duration: string): {
  duracaoTipo: ActiveCombatRitual["duracaoTipo"];
  rodadasTotais?: number;
  custoSustentacao: number;
} {
  const lower = (duration || "").toLowerCase();
  if (lower.includes("sustentad")) {
    return { duracaoTipo: "sustentada", custoSustentacao: 1 };
  }
  const roundsMatch = lower.match(/(\d+)\s*rodad/);
  if (roundsMatch) {
    const n = Math.max(1, parseInt(roundsMatch[1], 10) || 1);
    return { duracaoTipo: "rodadas", rodadasTotais: n, custoSustentacao: 0 };
  }
  if (lower.includes("permanente")) {
    return { duracaoTipo: "permanente", custoSustentacao: 0 };
  }
  return { duracaoTipo: "cena", custoSustentacao: 0 };
}

function normalizeElementForSymbol(el: string): ParanormalElement {
  const found = CANONICAL_ELEMENTS.find(
    (c) => c.toLowerCase() === el.trim().toLowerCase()
  );
  return found ?? "Medo";
}

export function ActiveCombatRitualsPanel({
  initiative,
  activeTurnIndex,
  round,
  partyAgents,
  activeRituals,
  lastTurnNotices,
  onDismissNotices,
  onAddRitual,
  onToggleRitual,
  onRemoveRitual,
  onClearInactive,
}: ActiveCombatRitualsPanelProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [casterParticipantId, setCasterParticipantId] = useState("");
  const [ritualId, setRitualId] = useState<string | undefined>(undefined);
  const [nome, setNome] = useState("");
  const [elemento, setElemento] = useState<ParanormalElement>("Sangue");
  const [circulo, setCirculo] = useState<number>(1);
  const [forma, setForma] = useState<ActiveCombatRitual["forma"]>("Padrao");
  const [alvo, setAlvo] = useState("Próprio");
  const [duracaoTipo, setDuracaoTipo] =
    useState<ActiveCombatRitual["duracaoTipo"]>("sustentada");
  const [rodadasTotais, setRodadasTotais] = useState("3");
  const [custoSustentacao, setCustoSustentacao] = useState("1");

  const activeEntry = initiative[activeTurnIndex] ?? null;

  const selectedEntry = useMemo(
    () =>
      initiative.find((e) => e.id === casterParticipantId) ??
      activeEntry ??
      initiative[0] ??
      null,
    [initiative, casterParticipantId, activeEntry]
  );

  const selectedAgent = useMemo(() => {
    if (!selectedEntry || selectedEntry.type !== "agent" || !selectedEntry.refId) {
      return null;
    }
    return partyAgents.find((a) => a.id === selectedEntry.refId) ?? null;
  }, [selectedEntry, partyAgents]);

  const allCatalogRituals = useMemo(
    () => sortRitualsCanonically([...BASE_RITUALS, ...COMMUNITY_RITUALS]),
    []
  );

  const filteredQuickRituals = useMemo(() => {
    const q = search.trim().toLowerCase();
    const basePool: AgentRitual[] =
      selectedAgent && selectedAgent.rituals.length > 0 && !q
        ? selectedAgent.rituals
        : allCatalogRituals;
    if (!q) return basePool.slice(0, 12);
    return allCatalogRituals
      .filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.element.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [search, selectedAgent, allCatalogRituals]);

  const openModal = () => {
    const defaultCaster = activeEntry ?? initiative[0] ?? null;
    setCasterParticipantId(defaultCaster?.id ?? "");
    setRitualId(undefined);
    setNome("");
    setElemento("Sangue");
    setCirculo(1);
    setForma("Padrao");
    setAlvo("Próprio");
    setDuracaoTipo("sustentada");
    setRodadasTotais("3");
    setCustoSustentacao("1");
    setSearch("");
    setModalOpen(true);
  };

  const applyCatalogRitual = (r: AgentRitual) => {
    setRitualId(r.id);
    setNome(r.name);
    setElemento(r.element === "Variável" ? "Medo" : r.element);
    setCirculo(r.circle);
    setAlvo(r.target || "Próprio");
    const inferred = inferDurationFromText(r.duration);
    setDuracaoTipo(inferred.duracaoTipo);
    if (inferred.rodadasTotais) {
      setRodadasTotais(String(inferred.rodadasTotais));
    }
    setCustoSustentacao(String(inferred.custoSustentacao));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || !selectedEntry) return;

    const totalRounds =
      duracaoTipo === "rodadas"
        ? Math.max(1, parseInt(rodadasTotais, 10) || 1)
        : undefined;
    const sustainCost =
      duracaoTipo === "sustentada"
        ? Math.max(0, parseInt(custoSustentacao, 10) || 0)
        : 0;

    onAddRitual({
      id: generateId("acrit"),
      ritualId,
      nome: nome.trim(),
      elemento,
      circulo,
      forma,
      casterParticipantId: selectedEntry.id,
      casterAgentId:
        selectedEntry.type === "agent" ? selectedEntry.refId : undefined,
      casterName: selectedEntry.name,
      alvo: alvo.trim() || undefined,
      duracaoTipo,
      rodadasTotais: totalRounds,
      rodadasRestantes: totalRounds,
      custoSustentacao: sustainCost,
      rodadaInicio: round,
      ativo: true,
    });
    setModalOpen(false);
  };

  const activeCount = activeRituals.filter((r) => r.ativo).length;
  const inactiveCount = activeRituals.length - activeCount;

  const sortedRituals = useMemo(
    () =>
      [...activeRituals].sort((a, b) => Number(b.ativo) - Number(a.ativo)),
    [activeRituals]
  );

  const fieldCls =
    "h-9 w-full rounded-[3px] border border-[#292932] bg-[#1B1B21] px-2.5 text-xs text-[#ECECEF] focus:outline-none focus:border-[#3E3E4B]";

  return (
    <Card className="rounded-[3px] border-[#292932] bg-[#141418] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#292932] pb-2.5">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-[#ECECEF]" strokeWidth={1.5} />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#ECECEF]">
            Rituais Ativos no Combate
          </h3>
          <span className="rounded-[2px] border border-[#292932] bg-[#1B1B21] px-1.5 py-0.5 font-mono text-[10px] text-[#9A9AA6]">
            {activeCount}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {inactiveCount > 0 && (
            <Button
              size="xs"
              variant="ghost"
              onClick={onClearInactive}
              className="text-[10px] text-[#9A9AA6]"
            >
              Limpar encerrados ({inactiveCount})
            </Button>
          )}
          <Button
            size="xs"
            variant="outline"
            onClick={openModal}
            disabled={initiative.length === 0}
            title={
              initiative.length === 0
                ? "Adicione ao menos um combatente na iniciativa primeiro"
                : "Registrar ritual sustentado ou de duração no combate"
            }
          >
            <Plus className="h-3 w-3" /> Ritual Ativo
          </Button>
        </div>
      </div>

      {/* Aviso de descontos automáticos / expirações do último avanço de turno */}
      {lastTurnNotices.length > 0 && (
        <div className="rounded-[3px] border border-amber-500/30 bg-[#1B1B21] px-3 py-2 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-amber-300">
              <Zap className="h-3 w-3" /> Atualização do Turno
            </span>
            <button
              type="button"
              onClick={onDismissNotices}
              className="font-mono text-[10px] text-[#9A9AA6] hover:text-[#ECECEF]"
            >
              OK
            </button>
          </div>
          {lastTurnNotices.map((msg, i) => (
            <p key={i} className="text-[11px] text-[#ECECEF] leading-snug">
              {msg}
            </p>
          ))}
        </div>
      )}

      {sortedRituals.length === 0 ? (
        <p className="rounded-[3px] border border-dashed border-[#292932] bg-[#0D0D10] px-3 py-4 text-center text-[11px] text-[#9A9AA6]">
          Nenhum ritual ativo registrado. Rituais sustentados descontam PE
          automaticamente no turno do conjurador.
        </p>
      ) : (
        <div className="space-y-2">
          {sortedRituals.map((rit) => {
            const symElem = normalizeElementForSymbol(rit.elemento);
            const elemStyle = ELEMENT_STYLES[symElem];
            const isCastersTurn =
              rit.ativo && activeEntry?.id === rit.casterParticipantId;

            return (
              <div
                key={rit.id}
                className={cn(
                  "rounded-[3px] border bg-[#0D0D10] p-2.5 transition-colors border-l-[3px]",
                  rit.ativo
                    ? elemStyle?.borderLeft ?? "border-l-[#3E3E4B]"
                    : "border-l-[#292932] opacity-55",
                  isCastersTurn ? "border-[#3E3E4B] bg-[#16161C]" : "border-[#292932]"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    <ElementSymbol
                      element={symElem}
                      colored
                      className="h-4 w-4 mt-0.5 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-semibold text-[#ECECEF] truncate">
                          {rit.nome}
                        </span>
                        <span className="rounded-[2px] border border-[#292932] bg-[#1B1B21] px-1.5 py-0.5 font-mono text-[10px] leading-none text-[#9A9AA6]">
                          {rit.circulo}º ·{" "}
                          {rit.forma === "Padrao" ? "Padrão" : rit.forma}
                        </span>
                        {!rit.ativo && (
                          <span className="rounded-[2px] border border-red-500/30 bg-red-950/30 px-1.5 py-0.5 font-mono text-[10px] leading-none text-red-300">
                            Encerrado
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[10px] text-[#9A9AA6]">
                        <span>
                          Conjurador:{" "}
                          <strong className="text-[#ECECEF]">
                            {rit.casterName}
                          </strong>
                        </span>
                        {rit.alvo && (
                          <span>
                            Alvo:{" "}
                            <strong className="text-[#ECECEF]">
                              {rit.alvo}
                            </strong>
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-amber-300">
                          <Clock className="h-2.5 w-2.5" />
                          {rit.duracaoTipo === "sustentada"
                            ? `Sustentada (${rit.custoSustentacao} PE/turno)`
                            : rit.duracaoTipo === "rodadas"
                            ? `${rit.rodadasRestantes ?? 0}/${
                                rit.rodadasTotais ?? 0
                              } rodadas`
                            : rit.duracaoTipo === "permanente"
                            ? "Permanente"
                            : "Cena"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleRitual(rit.id)}
                      className={cn(
                        "rounded-[2px] p-1 transition-colors",
                        rit.ativo
                          ? "text-[#9A9AA6] hover:bg-[#1B1B21] hover:text-amber-300"
                          : "text-emerald-400 hover:bg-[#1B1B21]"
                      )}
                      title={rit.ativo ? "Encerrar ritual" : "Reativar ritual"}
                    >
                      <Power className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveRitual(rit.id)}
                      className="rounded-[2px] p-1 text-[#9A9AA6] hover:bg-[#1B1B21] hover:text-red-400 transition-colors"
                      title="Remover registro"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Adicionar Ritual Ativo (usa Portal z-[100] do primitivo Modal) */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Adicionar Ritual Ativo ao Combate"
        description="Rituais sustentados descontam PE automaticamente no turno do conjurador; rituais em rodadas decrementam sozinhos."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Conjurador (na Iniciativa)
            </label>
            <select
              value={selectedEntry?.id ?? ""}
              onChange={(e) => setCasterParticipantId(e.target.value)}
              className={fieldCls}
              required
            >
              {initiative.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name} ({entry.type === "agent" ? "Agente" : "Ameaça/NPC"})
                </option>
              ))}
            </select>
          </div>

          {/* Seletor rápido da ficha do agente ou Compêndio */}
          <div className="rounded-[3px] border border-[#292932] bg-[#0D0D10] p-2.5 space-y-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6E7A]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  selectedAgent && selectedAgent.rituals.length > 0
                    ? `Buscar ritual (mostrando rituais de ${selectedAgent.name})...`
                    : "Buscar ritual no Compêndio..."
                }
                className="h-8 pl-8 text-xs"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
              {filteredQuickRituals.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => applyCatalogRitual(r)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-[2px] border px-2 py-1 text-[11px] transition-colors",
                    ritualId === r.id
                      ? "border-[#ECECEF] bg-[#1B1B21] text-[#ECECEF]"
                      : "border-[#292932] bg-[#141418] text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF]"
                  )}
                >
                  <ElementSymbol
                    element={normalizeElementForSymbol(r.element)}
                    colored
                    className="h-3 w-3 shrink-0"
                  />
                  <span>{r.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
            <div className="sm:col-span-3 space-y-1.5">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                Nome do Ritual *
              </label>
              <Input
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex.: Velocidade Mortal"
              />
            </div>

            <div className="sm:col-span-2 space-y-1.5">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                Elemento
              </label>
              <select
                value={elemento}
                onChange={(e) =>
                  setElemento(e.target.value as ParanormalElement)
                }
                className={fieldCls}
              >
                {CANONICAL_ELEMENTS.map((el) => (
                  <option key={el} value={el}>
                    {el}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-1 space-y-1.5">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                Círculo
              </label>
              <select
                value={circulo}
                onChange={(e) => setCirculo(Number(e.target.value))}
                className={fieldCls}
              >
                <option value={1}>1º</option>
                <option value={2}>2º</option>
                <option value={3}>3º</option>
                <option value={4}>4º</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                Forma
              </label>
              <select
                value={forma}
                onChange={(e) =>
                  setForma(e.target.value as ActiveCombatRitual["forma"])
                }
                className={fieldCls}
              >
                <option value="Padrao">Padrão</option>
                <option value="Discente">Discente</option>
                <option value="Verdadeiro">Verdadeiro</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                Alvo
              </label>
              <Input
                value={alvo}
                onChange={(e) => setAlvo(e.target.value)}
                placeholder="Ex.: Próprio, Grupo..."
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                Duração
              </label>
              <select
                value={duracaoTipo}
                onChange={(e) =>
                  setDuracaoTipo(
                    e.target.value as ActiveCombatRitual["duracaoTipo"]
                  )
                }
                className={fieldCls}
              >
                <option value="sustentada">Sustentada (PE/turno)</option>
                <option value="rodadas">Por Rodadas</option>
                <option value="cena">Cena</option>
                <option value="permanente">Permanente</option>
              </select>
            </div>
          </div>

          {duracaoTipo === "sustentada" && (
            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                Custo de Sustentação (PE por turno)
              </label>
              <Input
                type="number"
                min={0}
                value={custoSustentacao}
                onChange={(e) => setCustoSustentacao(e.target.value)}
                className="font-mono w-32"
              />
            </div>
          )}

          {duracaoTipo === "rodadas" && (
            <div className="space-y-1.5">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                Total de Rodadas
              </label>
              <Input
                type="number"
                min={1}
                value={rodadasTotais}
                onChange={(e) => setRodadasTotais(e.target.value)}
                className="font-mono w-32"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-[#292932] pt-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              Registrar Ritual Ativo
            </Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}
