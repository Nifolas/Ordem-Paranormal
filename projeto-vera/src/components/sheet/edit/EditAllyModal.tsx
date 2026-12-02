"use client";

import React, { useEffect, useState } from "react";
import type { AgentAlly, AllyType } from "@/types/ordem";
import { Button, Input, Modal, Textarea } from "@/components/ui/primitives";

interface EditAllyModalProps {
  ally: AgentAlly | null;
  onClose: () => void;
  onSave: (updated: AgentAlly) => void;
}

export function EditAllyModal({ ally, onClose, onSave }: EditAllyModalProps) {
  const [name, setName] = useState("");
  const [kind, setKind] = useState<AllyType>("aliado");
  const [bonusSummary, setBonusSummary] = useState("");
  const [abilityName, setAbilityName] = useState("");
  const [abilityPeCost, setAbilityPeCost] = useState("0");
  const [abilityRollFormula, setAbilityRollFormula] = useState("");
  const [abilityDescription, setAbilityDescription] = useState("");
  const [combatStatsEnabled, setCombatStatsEnabled] = useState(false);
  const [petPv, setPetPv] = useState("20");
  const [petMaxPv, setPetMaxPv] = useState("20");
  const [petDefense, setPetDefense] = useState("15");
  const [petAttack, setPetAttack] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!ally) return;
    setName(ally.name);
    setKind(ally.kind);
    setBonusSummary(ally.bonusSummary ?? "");
    setAbilityName(ally.abilityName ?? "");
    setAbilityPeCost(String(ally.abilityPeCost ?? 0));
    setAbilityRollFormula(ally.abilityRollFormula ?? "");
    setAbilityDescription(ally.abilityDescription ?? "");
    setCombatStatsEnabled(Boolean(ally.combatStatsEnabled));
    setPetPv(String(ally.petPv ?? 20));
    setPetMaxPv(String(ally.petMaxPv ?? 20));
    setPetDefense(String(ally.petDefense ?? 15));
    setPetAttack(ally.petAttack ?? "");
    setNotes(ally.notes ?? "");
  }, [ally]);

  const parseIntSafe = (val: string, fallback: number) => {
    const n = Number.parseInt(val.trim(), 10);
    return Number.isFinite(n) ? n : fallback;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ally) return;

    onSave({
      ...ally,
      name: name.trim() || ally.name,
      kind,
      bonusSummary: bonusSummary.trim(),
      abilityName: abilityName.trim() || ally.abilityName,
      abilityPeCost: Math.max(0, parseIntSafe(abilityPeCost, 0)),
      abilityRollFormula: abilityRollFormula.trim() || undefined,
      abilityDescription: abilityDescription.trim(),
      combatStatsEnabled,
      petPv: combatStatsEnabled ? parseIntSafe(petPv, 20) : ally.petPv,
      petMaxPv: combatStatsEnabled
        ? Math.max(1, parseIntSafe(petMaxPv, 20))
        : ally.petMaxPv,
      petDefense: combatStatsEnabled
        ? parseIntSafe(petDefense, 15)
        : ally.petDefense,
      petAttack: combatStatsEnabled ? petAttack.trim() || undefined : ally.petAttack,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  const fieldCls =
    "h-9 w-full rounded-[3px] border border-[#292932] bg-[#1B1B21] px-2.5 text-xs text-[#ECECEF] focus:outline-none focus:border-[#3E3E4B]";

  return (
    <Modal
      open={Boolean(ally)}
      onClose={onClose}
      title="Editar Aliado / Mascote"
      description="Personalize benefícios, habilidades, estatísticas e anotações deste aliado."
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Nome
            </label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Tipo
            </label>
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as AllyType)}
              className={fieldCls}
            >
              <option value="aliado">Aliado</option>
              <option value="pet">Mascote / Drone</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
            Benefício Mecânico / Bônus Concedido
          </label>
          <Input
            value={bonusSummary}
            onChange={(e) => setBonusSummary(e.target.value)}
            placeholder="Ex.: +2 em Ocultismo e Vontade"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Habilidade Ativa
            </label>
            <Input
              value={abilityName}
              onChange={(e) => setAbilityName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Custo em PE
            </label>
            <Input
              type="text"
              inputMode="numeric"
              value={abilityPeCost}
              onChange={(e) => setAbilityPeCost(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Fórmula (opcional)
            </label>
            <Input
              value={abilityRollFormula}
              onChange={(e) => setAbilityRollFormula(e.target.value)}
              placeholder="Ex.: 2d8+2"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
            Descrição da Habilidade
          </label>
          <Textarea
            rows={3}
            value={abilityDescription}
            onChange={(e) => setAbilityDescription(e.target.value)}
          />
        </div>

        <div className="space-y-2.5 rounded-[3px] border border-[#292932] bg-[#0D0D10] p-3">
          <label className="flex items-center gap-2 font-mono text-[11px] text-[#ECECEF]">
            <input
              type="checkbox"
              checked={combatStatsEnabled}
              onChange={(e) => setCombatStatsEnabled(e.target.checked)}
              className="rounded-[2px]"
            />
            Exibir estatísticas de combate (PV / Defesa / Ataque)
          </label>
          {combatStatsEnabled && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="space-y-1">
                <label className="block font-mono text-[9px] uppercase text-[#9A9AA6]">
                  PV Atual
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={petPv}
                  onChange={(e) => setPetPv(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="block font-mono text-[9px] uppercase text-[#9A9AA6]">
                  PV Máx.
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={petMaxPv}
                  onChange={(e) => setPetMaxPv(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="block font-mono text-[9px] uppercase text-[#9A9AA6]">
                  Defesa
                </label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={petDefense}
                  onChange={(e) => setPetDefense(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="block font-mono text-[9px] uppercase text-[#9A9AA6]">
                  Ataque
                </label>
                <Input
                  value={petAttack}
                  onChange={(e) => setPetAttack(e.target.value)}
                  placeholder="1d6+2"
                />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
            Anotações
          </label>
          <Textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notas livres sobre o aliado ou mascote..."
          />
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#292932] pt-3">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary" size="sm">
            Salvar Alterações
          </Button>
        </div>
      </form>
    </Modal>
  );
}
