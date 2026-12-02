"use client";

import React, { useEffect, useState } from "react";
import type {
  AbilitySource,
  AgentAbility,
  ParanormalElement,
} from "@/types/ordem";
import { CANONICAL_ELEMENTS } from "@/lib/element-order";
import { Button, Input, Modal, Textarea } from "@/components/ui/primitives";

const ABILITY_SOURCES: AbilitySource[] = [
  "Classe",
  "Trilha",
  "Origem",
  "Paranormal",
  "Geral",
  "Homebrew",
];

const ACTION_TYPES = [
  "Passiva",
  "Padrão",
  "Movimento",
  "Livre",
  "Reação",
  "Completa",
];

interface EditAbilityModalProps {
  ability: AgentAbility | null;
  onClose: () => void;
  onSave: (updated: AgentAbility) => void;
}

export function EditAbilityModal({
  ability,
  onClose,
  onSave,
}: EditAbilityModalProps) {
  const [name, setName] = useState("");
  const [source, setSource] = useState<AbilitySource>("Classe");
  const [element, setElement] = useState<string>("");
  const [peCost, setPeCost] = useState("0");
  const [actionType, setActionType] = useState("Passiva");
  const [prerequisites, setPrerequisites] = useState("");
  const [description, setDescription] = useState("");
  const [affinityDescription, setAffinityDescription] = useState("");

  useEffect(() => {
    if (!ability) return;
    setName(ability.name);
    setSource(ability.source);
    setElement(ability.element ?? "");
    setPeCost(String(ability.peCost ?? 0));
    setActionType(ability.actionType ?? (ability.peCost > 0 ? "Padrão" : "Passiva"));
    setPrerequisites(ability.prerequisites ?? "");
    setDescription(ability.description ?? "");
    setAffinityDescription(ability.affinityDescription ?? "");
  }, [ability]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ability) return;
    const parsedPe = Number.parseInt(peCost.trim(), 10);

    onSave({
      ...ability,
      name: name.trim() || ability.name,
      source,
      element: element ? (element as ParanormalElement) : undefined,
      peCost: Number.isFinite(parsedPe) ? Math.max(0, parsedPe) : 0,
      actionType: actionType.trim() || undefined,
      prerequisites: prerequisites.trim() || undefined,
      description: description.trim(),
      affinityDescription: affinityDescription.trim() || undefined,
    });
    onClose();
  };

  const fieldCls =
    "h-9 w-full rounded-[3px] border border-[#292932] bg-[#1B1B21] px-2.5 text-xs text-[#ECECEF] focus:outline-none focus:border-[#3E3E4B]";

  return (
    <Modal
      open={Boolean(ability)}
      onClose={onClose}
      title="Editar Habilidade / Poder"
      description="As alterações ficam salvas apenas na ficha deste agente."
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
            Nome
          </label>
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Categoria / Origem
            </label>
            <select
              value={source}
              onChange={(e) => setSource(e.target.value as AbilitySource)}
              className={fieldCls}
            >
              {ABILITY_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Elemento (opcional)
            </label>
            <select
              value={element}
              onChange={(e) => setElement(e.target.value)}
              className={fieldCls}
            >
              <option value="">Sem elemento</option>
              {CANONICAL_ELEMENTS.map((el) => (
                <option key={el} value={el}>
                  {el}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Custo em PE
            </label>
            <Input
              type="text"
              inputMode="numeric"
              value={peCost}
              onChange={(e) => setPeCost(e.target.value)}
              placeholder="0"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Ação / Execução
            </label>
            <Input
              list="vera-ability-actions"
              value={actionType}
              onChange={(e) => setActionType(e.target.value)}
              placeholder="Passiva, Padrão, Livre..."
            />
            <datalist id="vera-ability-actions">
              {ACTION_TYPES.map((a) => (
                <option key={a} value={a} />
              ))}
            </datalist>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Pré-requisitos / Notas
            </label>
            <Input
              value={prerequisites}
              onChange={(e) => setPrerequisites(e.target.value)}
              placeholder="Ex.: NEX 30%, Sangue 1..."
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
            Descrição Completa
          </label>
          <Textarea
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        {(source === "Paranormal" || Boolean(affinityDescription)) && (
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Efeito de Afinidade (opcional)
            </label>
            <Textarea
              rows={2}
              value={affinityDescription}
              onChange={(e) => setAffinityDescription(e.target.value)}
              placeholder="Bônus adicional ao possuir afinidade com o elemento..."
            />
          </div>
        )}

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
