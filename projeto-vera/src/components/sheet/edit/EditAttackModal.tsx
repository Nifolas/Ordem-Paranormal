"use client";

import React, { useEffect, useState } from "react";
import type { AgentAttack, AttributeKey, SkillKey } from "@/types/ordem";
import { SKILLS_LIST } from "@/data/skills";
import { Button, Input, Modal, Textarea } from "@/components/ui/primitives";

const ATTRIBUTES: AttributeKey[] = ["AGI", "FOR", "INT", "PRE", "VIG"];
const DAMAGE_TYPES = [
  "Corte",
  "Impacto",
  "Perfuração",
  "Balístico",
  "Fogo",
  "Eletricidade",
  "Frio",
  "Químico",
  "Mental",
  "Sangue",
  "Morte",
  "Conhecimento",
  "Energia",
  "Medo",
];
const RANGES = [
  "Corpo a corpo",
  "Curto (9m)",
  "Médio (18m)",
  "Longo (36m)",
  "Extremo (90m)",
];

interface EditAttackModalProps {
  attack: AgentAttack | null;
  onClose: () => void;
  onSave: (updated: AgentAttack) => void;
}

export function EditAttackModal({
  attack,
  onClose,
  onSave,
}: EditAttackModalProps) {
  const [name, setName] = useState("");
  const [skill, setSkill] = useState<SkillKey>("luta");
  const [attributeOverride, setAttributeOverride] = useState<string>("");
  const [attackBonus, setAttackBonus] = useState("0");
  const [damageFormula, setDamageFormula] = useState("1d6");
  const [damageBonus, setDamageBonus] = useState("0");
  const [extraDamageFormula, setExtraDamageFormula] = useState("");
  const [damageType, setDamageType] = useState("Corte");
  const [threatRange, setThreatRange] = useState("20");
  const [critMultiplier, setCritMultiplier] = useState("2");
  const [range, setRange] = useState("Corpo a corpo");
  const [ammoEnabled, setAmmoEnabled] = useState(false);
  const [ammoCurrent, setAmmoCurrent] = useState("0");
  const [ammoMax, setAmmoMax] = useState("0");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (!attack) return;
    setName(attack.name);
    setSkill(attack.skill);
    setAttributeOverride(attack.attributeOverride ?? "");
    setAttackBonus(String(attack.attackBonus ?? 0));
    setDamageFormula(attack.damageFormula ?? "1d6");
    setDamageBonus(String(attack.damageBonus ?? 0));
    setExtraDamageFormula(attack.extraDamageFormula ?? "");
    setDamageType(attack.damageType ?? "Corte");
    setThreatRange(String(attack.threatRange ?? 20));
    setCritMultiplier(String(attack.critMultiplier ?? 2));
    setRange(attack.range ?? "Corpo a corpo");
    setAmmoEnabled(Boolean(attack.ammoEnabled));
    setAmmoCurrent(String(attack.ammoCurrent ?? 0));
    setAmmoMax(String(attack.ammoMax ?? 0));
    setNotes(attack.notes ?? "");
  }, [attack]);

  const parseIntSafe = (val: string, fallback: number) => {
    const n = Number.parseInt(val.trim(), 10);
    return Number.isFinite(n) ? n : fallback;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!attack) return;
    const cleanName = name.trim() || attack.name;
    const parsedThreat = Math.max(1, Math.min(20, parseIntSafe(threatRange, 20)));
    const parsedCrit = Math.max(2, Math.min(10, parseIntSafe(critMultiplier, 2)));

    onSave({
      ...attack,
      name: cleanName,
      skill,
      attributeOverride: attributeOverride
        ? (attributeOverride as AttributeKey)
        : undefined,
      attackBonus: parseIntSafe(attackBonus, 0),
      damageFormula: damageFormula.trim() || "1d4",
      damageBonus: parseIntSafe(damageBonus, 0),
      extraDamageFormula: extraDamageFormula.trim() || undefined,
      damageType: damageType.trim() || "Impacto",
      threatRange: parsedThreat,
      critMultiplier: parsedCrit,
      range: range.trim() || "Corpo a corpo",
      ammoEnabled,
      ammoCurrent: ammoEnabled ? Math.max(0, parseIntSafe(ammoCurrent, 0)) : attack.ammoCurrent,
      ammoMax: ammoEnabled ? Math.max(0, parseIntSafe(ammoMax, 0)) : attack.ammoMax,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  const fieldCls =
    "h-9 w-full rounded-[3px] border border-[#292932] bg-[#1B1B21] px-2.5 text-xs text-[#ECECEF] focus:outline-none focus:border-[#3E3E4B]";

  return (
    <Modal
      open={Boolean(attack)}
      onClose={onClose}
      title="Editar Ataque"
      description="Personalize bônus, dados, crítico e propriedades deste ataque apenas nesta ficha."
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
            Nome do Ataque / Arma
          </label>
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Perícia de Ataque
            </label>
            <select
              value={skill}
              onChange={(e) => setSkill(e.target.value as SkillKey)}
              className={fieldCls}
            >
              {SKILLS_LIST.map((sk) => (
                <option key={sk.key} value={sk.key}>
                  {sk.name} ({sk.defaultAttribute})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Atributo Base
            </label>
            <select
              value={attributeOverride}
              onChange={(e) => setAttributeOverride(e.target.value)}
              className={fieldCls}
            >
              <option value="">Padrão da perícia</option>
              {ATTRIBUTES.map((attr) => (
                <option key={attr} value={attr}>
                  {attr}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Bônus Extra no Ataque
            </label>
            <Input
              type="text"
              inputMode="numeric"
              value={attackBonus}
              onChange={(e) => setAttackBonus(e.target.value)}
              placeholder="Ex.: 2, 5, -1"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Fórmula de Dano
            </label>
            <Input
              value={damageFormula}
              onChange={(e) => setDamageFormula(e.target.value)}
              placeholder="Ex.: 2d6, 1d8+4"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Bônus Extra de Dano
            </label>
            <Input
              type="text"
              inputMode="numeric"
              value={damageBonus}
              onChange={(e) => setDamageBonus(e.target.value)}
              placeholder="Ex.: 2, -1"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Tipo de Dano
            </label>
            <Input
              list="vera-damage-types"
              value={damageType}
              onChange={(e) => setDamageType(e.target.value)}
              placeholder="Corte, Balístico..."
            />
            <datalist id="vera-damage-types">
              {DAMAGE_TYPES.map((dt) => (
                <option key={dt} value={dt} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Margem Crítico
            </label>
            <Input
              type="text"
              inputMode="numeric"
              value={threatRange}
              onChange={(e) => setThreatRange(e.target.value)}
              placeholder="18, 19, 20"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Multiplicador (x)
            </label>
            <Input
              type="text"
              inputMode="numeric"
              value={critMultiplier}
              onChange={(e) => setCritMultiplier(e.target.value)}
              placeholder="2, 3, 4"
            />
          </div>

          <div className="space-y-1.5 col-span-2">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Alcance
            </label>
            <Input
              list="vera-attack-ranges"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              placeholder="Corpo a corpo, Curto..."
            />
            <datalist id="vera-attack-ranges">
              {RANGES.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
              Dano Extra (Dados, opcional)
            </label>
            <Input
              value={extraDamageFormula}
              onChange={(e) => setExtraDamageFormula(e.target.value)}
              placeholder="Ex.: 1d6 (maldição / efeito)"
            />
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6] pt-1">
              <input
                type="checkbox"
                checked={ammoEnabled}
                onChange={(e) => setAmmoEnabled(e.target.checked)}
                className="rounded-[2px]"
              />
              Controlar munição / cargas
            </label>
            {ammoEnabled && (
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="text"
                  inputMode="numeric"
                  value={ammoCurrent}
                  onChange={(e) => setAmmoCurrent(e.target.value)}
                  placeholder="Atual"
                />
                <Input
                  type="text"
                  inputMode="numeric"
                  value={ammoMax}
                  onChange={(e) => setAmmoMax(e.target.value)}
                  placeholder="Máx."
                />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
            Observações / Propriedades Livres
          </label>
          <Textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex.: Bônus do mestre, empunhadura dupla, efeito especial..."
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
