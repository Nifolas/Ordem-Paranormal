"use client";

import React, { useEffect, useState } from "react";
import type {
  AgentRitual,
  ParanormalElement,
  RitualDamageByVersion,
} from "@/types/ordem";
import { CANONICAL_ELEMENTS } from "@/lib/element-order";
import { lookupCatalogRitualDamage } from "@/lib/ritual-damage";
import { Button, Input, Modal, Textarea } from "@/components/ui/primitives";

interface EditRitualModalProps {
  ritual: AgentRitual | null;
  onClose: () => void;
  onSave: (updated: AgentRitual) => void;
}

export function EditRitualModal({
  ritual,
  onClose,
  onSave,
}: EditRitualModalProps) {
  const [name, setName] = useState("");
  const [element, setElement] = useState<ParanormalElement>("Sangue");
  const [circle, setCircle] = useState<1 | 2 | 3 | 4>(1);
  const [execution, setExecution] = useState("Padrão");
  const [range, setRange] = useState("Curto");
  const [target, setTarget] = useState("");
  const [duration, setDuration] = useState("Cena");
  const [resistance, setResistance] = useState("");
  const [peCost, setPeCost] = useState("1");
  const [dtBonus, setDtBonus] = useState("0");
  const [damageBonus, setDamageBonus] = useState("0");
  const [normalDmg, setNormalDmg] = useState("");
  const [normalDmgType, setNormalDmgType] = useState("");
  const [normalHalf, setNormalHalf] = useState(false);
  const [discenteDmg, setDiscenteDmg] = useState("");
  const [discenteDmgType, setDiscenteDmgType] = useState("");
  const [discenteHalf, setDiscenteHalf] = useState(false);
  const [verdadeiroDmg, setVerdadeiroDmg] = useState("");
  const [verdadeiroDmgType, setVerdadeiroDmgType] = useState("");
  const [verdadeiroHalf, setVerdadeiroHalf] = useState(false);
  const [description, setDescription] = useState("");
  const [discente, setDiscente] = useState("");
  const [verdadeira, setVerdadeira] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!ritual) return;
    const baseDmg =
      ritual.damageByVersion ?? lookupCatalogRitualDamage(ritual) ?? {};
    setName(ritual.name);
    setElement(ritual.element);
    setCircle(ritual.circle);
    setExecution(ritual.execution ?? "Padrão");
    setRange(ritual.range ?? "Curto");
    setTarget(ritual.target ?? "");
    setDuration(ritual.duration ?? "Cena");
    setResistance(ritual.resistance ?? "");
    setPeCost(String(ritual.peCost ?? 1));
    setDtBonus(String(ritual.dtBonus ?? 0));
    setDamageBonus(String(ritual.damageBonus ?? 0));
    setNormalDmg(baseDmg.normal?.damage ?? "");
    setNormalDmgType(baseDmg.normal?.damageType ?? "");
    setNormalHalf(Boolean(baseDmg.normal?.halfOnResist));
    setDiscenteDmg(baseDmg.discente?.damage ?? "");
    setDiscenteDmgType(baseDmg.discente?.damageType ?? "");
    setDiscenteHalf(Boolean(baseDmg.discente?.halfOnResist));
    setVerdadeiroDmg(baseDmg.verdadeiro?.damage ?? "");
    setVerdadeiroDmgType(baseDmg.verdadeiro?.damageType ?? "");
    setVerdadeiroHalf(Boolean(baseDmg.verdadeiro?.halfOnResist));
    setDescription(ritual.description ?? "");
    setDiscente(ritual.discente ?? "");
    setVerdadeira(ritual.verdadeira ?? "");
    setNotes(ritual.notes ?? "");
  }, [ritual]);

  const parseIntSafe = (val: string, fallback: number) => {
    const n = Number.parseInt(val.trim(), 10);
    return Number.isFinite(n) ? n : fallback;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ritual) return;

    const damageByVersion: RitualDamageByVersion = {};
    if (normalDmg.trim()) {
      damageByVersion.normal = {
        damage: normalDmg.trim(),
        damageType: normalDmgType.trim() || undefined,
        halfOnResist: normalHalf,
      };
    }
    if (discenteDmg.trim()) {
      damageByVersion.discente = {
        damage: discenteDmg.trim(),
        damageType: discenteDmgType.trim() || undefined,
        halfOnResist: discenteHalf,
      };
    }
    if (verdadeiroDmg.trim()) {
      damageByVersion.verdadeiro = {
        damage: verdadeiroDmg.trim(),
        damageType: verdadeiroDmgType.trim() || undefined,
        halfOnResist: verdadeiroHalf,
      };
    }

    const hasDamage =
      Boolean(damageByVersion.normal) ||
      Boolean(damageByVersion.discente) ||
      Boolean(damageByVersion.verdadeiro);

    onSave({
      ...ritual,
      name: name.trim() || ritual.name,
      element,
      circle,
      execution: execution.trim() || "Padrão",
      range: range.trim() || "Curto",
      target: target.trim(),
      duration: duration.trim() || "Instantânea",
      resistance: resistance.trim(),
      peCost: Math.max(0, parseIntSafe(peCost, ritual.peCost)),
      dtBonus: parseIntSafe(dtBonus, 0),
      damageBonus: parseIntSafe(damageBonus, 0),
      damageByVersion: hasDamage ? damageByVersion : undefined,
      description: description.trim(),
      discente: discente.trim() || undefined,
      verdadeira: verdadeira.trim() || undefined,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  const fieldCls =
    "h-9 w-full rounded-[3px] border border-[#292932] bg-[#1B1B21] px-2.5 text-xs text-[#ECECEF] focus:outline-none focus:border-[#3E3E4B]";

  return (
    <Modal
      open={Boolean(ritual)}
      onClose={onClose}
      title="Editar Ritual"
      description="Modifique parâmetros, custos e descrições apenas para este agente."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2 space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Nome do Ritual
            </label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Elemento
            </label>
            <select
              value={element}
              onChange={(e) => setElement(e.target.value as ParanormalElement)}
              className={fieldCls}
            >
              {CANONICAL_ELEMENTS.map((el) => (
                <option key={el} value={el}>
                  {el}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Círculo
            </label>
            <select
              value={circle}
              onChange={(e) =>
                setCircle(Number(e.target.value) as 1 | 2 | 3 | 4)
              }
              className={fieldCls}
            >
              <option value={1}>1º Círculo</option>
              <option value={2}>2º Círculo</option>
              <option value={3}>3º Círculo</option>
              <option value={4}>4º Círculo</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Execução
            </label>
            <Input
              value={execution}
              onChange={(e) => setExecution(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Alcance
            </label>
            <Input value={range} onChange={(e) => setRange(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Alvo / Área
            </label>
            <Input value={target} onChange={(e) => setTarget(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Duração
            </label>
            <Input
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Resistência
            </label>
            <Input
              value={resistance}
              onChange={(e) => setResistance(e.target.value)}
              placeholder="Ex.: Vontade parcial"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Custo em PE (Normal)
            </label>
            <Input
              type="text"
              inputMode="numeric"
              value={peCost}
              onChange={(e) => setPeCost(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Ajuste de DT (opcional)
            </label>
            <Input
              type="text"
              inputMode="numeric"
              value={dtBonus}
              onChange={(e) => setDtBonus(e.target.value)}
              placeholder="Ex.: +2, -1"
            />
          </div>
        </div>

        {/* Dano por Versão (Normal, Discente, Verdadeiro) */}
        <div className="rounded-[3px] border border-[#292932] bg-[#101014] p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#9A9AA6]">
              Dano por Versão (Fórmula + Tipo)
            </span>
            <div className="flex items-center gap-2">
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                Bônus Extra de Dano
              </label>
              <Input
                type="text"
                inputMode="numeric"
                value={damageBonus}
                onChange={(e) => setDamageBonus(e.target.value)}
                placeholder="0"
                className="h-7 w-16 text-center font-mono text-xs"
              />
            </div>
          </div>

          {(
            [
              {
                label: "Normal",
                dmg: normalDmg,
                setDmg: setNormalDmg,
                type: normalDmgType,
                setType: setNormalDmgType,
                half: normalHalf,
                setHalf: setNormalHalf,
              },
              {
                label: "Discente",
                dmg: discenteDmg,
                setDmg: setDiscenteDmg,
                type: discenteDmgType,
                setType: setDiscenteDmgType,
                half: discenteHalf,
                setHalf: setDiscenteHalf,
              },
              {
                label: "Verdadeiro",
                dmg: verdadeiroDmg,
                setDmg: setVerdadeiroDmg,
                type: verdadeiroDmgType,
                setType: setVerdadeiroDmgType,
                half: verdadeiroHalf,
                setHalf: setVerdadeiroHalf,
              },
            ] as const
          ).map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
            >
              <span className="sm:col-span-2 font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                {row.label}
              </span>
              <Input
                value={row.dmg}
                onChange={(e) => row.setDmg(e.target.value)}
                placeholder="Ex.: 3d8+3 ou 2d6+2d8"
                className="sm:col-span-4 h-8 font-mono text-xs"
              />
              <Input
                value={row.type}
                onChange={(e) => row.setType(e.target.value)}
                placeholder={`Tipo (ex.: ${element})`}
                className="sm:col-span-4 h-8 text-xs"
              />
              <label className="sm:col-span-2 inline-flex items-center gap-1.5 text-[11px] text-[#9A9AA6] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={row.half}
                  onChange={(e) => row.setHalf(e.target.checked)}
                  className="rounded border-[#292932]"
                />
                <span>Metade</span>
              </label>
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
            Efeito Normal
          </label>
          <Textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Discente (opcional)
            </label>
            <Textarea
              rows={3}
              value={discente}
              onChange={(e) => setDiscente(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Verdadeira (opcional)
            </label>
            <Textarea
              rows={3}
              value={verdadeira}
              onChange={(e) => setVerdadeira(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
            Observações Personalizadas
          </label>
          <Input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex.: Ritual Predileto (-1 PE), componente especial..."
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
