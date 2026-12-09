"use client";

import React from "react";
import type { Agent, AttributeKey } from "@/types/ordem";
import { getClassById } from "@/data/classes";
import { getOriginById } from "@/data/origins";
import { getAgentSkillList } from "@/data/skills";
import {
  calculateCombatStats,
  calculateItemFinalCategory,
  calculateLoadAndCategories,
  getAgentEffectiveAttributes,
  getAgentEffectiveVitals,
  getProfessionTrainingDegree,
  getTrailCarryBonus,
  resolveAgentPrestigeAndCredit,
} from "@/lib/ordem-rules";

const ATTRS: AttributeKey[] = ["AGI", "FOR", "INT", "PRE", "VIG"];
const ROMAN = ["0", "I", "II", "III", "IV"];

export const PrintableAgentSheet = React.memo(function PrintableAgentSheet({
  agent,
}: {
  agent: Agent;
}) {
  const cls = getClassById(agent.classId);
  const origin = getOriginById(agent.originId);
  const trail = cls.trilhas.find((t) => t.id === agent.trilhaId);
  const attrs = getAgentEffectiveAttributes(agent);
  const vitals = getAgentEffectiveVitals(agent);
  const combat = calculateCombatStats(agent);
  const prestige = resolveAgentPrestigeAndCredit(agent);
  const skills = getAgentSkillList(agent);
  const load = calculateLoadAndCategories({
    forAttr: attrs.FOR,
    patente: prestige.patente,
    inventory: agent.inventory,
    extraCapacityBonus: getTrailCarryBonus(agent),
    organization: agent.organization,
    classId: agent.classId,
    professionTraining: getProfessionTrainingDegree(agent),
  });

  const usePd = Boolean(
    agent.optionalRules?.includes("jogando_sem_sanidade")
  );

  return (
    <div
      id="vera-sheet-print-area"
      className="hidden print:block bg-white text-black font-sans text-[10px] leading-snug"
    >
      {/* ================= PÁGINA 1: IDENTIDADE, VITAIS, PERÍCIAS E ATAQUES ================= */}
      <div className="p-5 space-y-3">
        {/* Cabeçalho Confidencial */}
        <div className="flex items-start justify-between border-b-2 border-black pb-2">
          <div>
            <p className="font-mono text-[8px] uppercase tracking-[0.22em] text-neutral-600">
              ORDO REALITAS // DOSSIÊ DE AGENTE V.E.R.A.
            </p>
            <h1 className="text-xl font-bold tracking-tight uppercase mt-0.5">
              {agent.name}
            </h1>
            <p className="text-[10px] text-neutral-700">
              Jogador: <strong>{agent.player || "—"}</strong> · Classe:{" "}
              <strong>{cls.name}</strong>
              {trail ? ` (${trail.name})` : ""} · Origem:{" "}
              <strong>{origin?.name ?? agent.originId}</strong>
              {agent.affinityElement ? ` · Afinidade: ${agent.affinityElement}` : ""}
            </p>
          </div>
          <div className="text-right font-mono">
            <span className="inline-block border border-black px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider">
              {prestige.patente}
            </span>
            <p className="mt-1 text-xs font-bold">NEX {agent.nex}%</p>
            <p className="text-[9px] text-neutral-600">
              PP: {prestige.prestigePoints} · Crédito: {prestige.creditLimit}
            </p>
          </div>
        </div>

        {/* Atributos + Vitais + Defesa */}
        <div className="grid grid-cols-12 gap-3">
          {/* 5 Atributos */}
          <div className="col-span-5 grid grid-cols-5 gap-1.5">
            {ATTRS.map((k) => (
              <div
                key={k}
                className="border border-black p-1.5 text-center"
              >
                <span className="block font-mono text-[8px] font-bold uppercase text-neutral-600">
                  {k}
                </span>
                <span className="block font-mono text-base font-bold">
                  {attrs[k]}
                </span>
              </div>
            ))}
          </div>

          {/* Vitais */}
          <div className="col-span-4 grid grid-cols-3 gap-1.5">
            <div className="border border-black p-1.5 text-center">
              <span className="block font-mono text-[8px] font-bold uppercase">
                PV
              </span>
              <span className="font-mono text-xs font-bold">
                {agent.status.pv.current}/{vitals.maxPv}
              </span>
            </div>
            <div className="border border-black p-1.5 text-center">
              <span className="block font-mono text-[8px] font-bold uppercase">
                {usePd ? "PD" : "SAN"}
              </span>
              <span className="font-mono text-xs font-bold">
                {usePd
                  ? `${agent.status.pd?.current ?? vitals.maxPd}/${vitals.maxPd}`
                  : `${agent.status.san.current}/${vitals.maxSan}`}
              </span>
            </div>
            <div className="border border-black p-1.5 text-center">
              <span className="block font-mono text-[8px] font-bold uppercase">
                PE ({vitals.peLimit}/t)
              </span>
              <span className="font-mono text-xs font-bold">
                {agent.status.pe.current}/{vitals.maxPe}
              </span>
            </div>
          </div>

          {/* Defesa & DT */}
          <div className="col-span-3 grid grid-cols-2 gap-1.5 font-mono text-[9px]">
            <div className="border border-black px-1.5 py-1">
              <span className="text-neutral-600">DEF</span>{" "}
              <strong className="text-xs">{combat.defense}</strong>
            </div>
            <div className="border border-black px-1.5 py-1">
              <span className="text-neutral-600">ESQ</span>{" "}
              <strong className="text-xs">{combat.dodge ?? "—"}</strong>
            </div>
            <div className="border border-black px-1.5 py-1">
              <span className="text-neutral-600">BLQ</span>{" "}
              <strong className="text-xs">{combat.blockRd ?? "—"}</strong>
            </div>
            <div className="border border-black px-1.5 py-1">
              <span className="text-neutral-600">DT</span>{" "}
              <strong className="text-xs">{combat.ritualDT}</strong>
            </div>
          </div>
        </div>

        {/* Grade de Perícias (2 colunas) */}
        <div className="space-y-1">
          <h2 className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] border-b border-black pb-0.5">
            Perícias
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
            {skills.map((sk) => {
              const total = sk.treinamento + sk.bonusOutros;
              const trained = sk.treinamento > 0;
              return (
                <div
                  key={sk.id}
                  className="flex items-center justify-between border-b border-neutral-200 py-0.5 font-mono text-[9px]"
                >
                  <span className={trained ? "font-bold" : "text-neutral-600"}>
                    {sk.nome}
                    {sk.especializacao ? ` (${sk.especializacao})` : ""}
                  </span>
                  <span>
                    {sk.atributoBase} ·{" "}
                    <strong>{total >= 0 ? `+${total}` : total}</strong>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Ataques */}
        <div className="space-y-1">
          <h2 className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] border-b border-black pb-0.5">
            Ataques & Combate ({agent.attacks.length})
          </h2>
          {agent.attacks.length === 0 ? (
            <p className="text-neutral-500 italic">Nenhum ataque cadastrado.</p>
          ) : (
            <table className="w-full border-collapse text-left font-mono text-[9px]">
              <thead>
                <tr className="border-b border-black">
                  <th className="py-0.5">Arma / Ataque</th>
                  <th className="py-0.5">Dano</th>
                  <th className="py-0.5">Crítico</th>
                  <th className="py-0.5">Alcance</th>
                  <th className="py-0.5">Notas</th>
                </tr>
              </thead>
              <tbody>
                {agent.attacks.map((atk) => (
                  <tr key={atk.id} className="border-b border-neutral-200">
                    <td className="py-0.5 font-bold">{atk.name}</td>
                    <td className="py-0.5">
                      {atk.damageFormula} ({atk.damageType})
                    </td>
                    <td className="py-0.5">
                      {atk.threatRange}/×{atk.critMultiplier}
                    </td>
                    <td className="py-0.5">{atk.range ?? "—"}</td>
                    <td className="py-0.5 text-neutral-600">{atk.notes ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ================= PÁGINA 2: HABILIDADES, RITUAIS & INVENTÁRIO ================= */}
      <div className="p-5 space-y-3 break-before-page">
        {/* Habilidades & Poderes */}
        <div className="space-y-1">
          <h2 className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] border-b border-black pb-0.5">
            Habilidades & Poderes ({agent.abilities.length})
          </h2>
          {agent.abilities.length === 0 ? (
            <p className="text-neutral-500 italic">Nenhuma habilidade.</p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {agent.abilities.map((ab) => (
                <div key={ab.id} className="border border-neutral-300 p-1.5">
                  <div className="flex items-center justify-between gap-1 font-bold">
                    <span>{ab.name}</span>
                    <span className="font-mono text-[8px] text-neutral-600">
                      {ab.source} {ab.peCost > 0 ? `· ${ab.peCost} PE` : ""}
                    </span>
                  </div>
                  <p className="text-[9px] text-neutral-700 mt-0.5">
                    {ab.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Rituais */}
        {agent.rituals.length > 0 && (
          <div className="space-y-1">
            <h2 className="font-mono text-[9px] font-bold uppercase tracking-[0.18em] border-b border-black pb-0.5">
              Rituais ({agent.rituals.length})
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {agent.rituals.map((rit) => (
                <div key={rit.id} className="border border-neutral-300 p-1.5">
                  <div className="flex items-center justify-between gap-1 font-bold">
                    <span>{rit.name}</span>
                    <span className="font-mono text-[8px] text-neutral-600">
                      {rit.element} · {rit.circle}ºC · {rit.peCost} PE
                    </span>
                  </div>
                  <p className="font-mono text-[8px] text-neutral-600">
                    {rit.execution} · {rit.range} · {rit.duration}
                  </p>
                  <p className="text-[9px] text-neutral-700 mt-0.5">
                    {rit.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Inventário & Carga */}
        <div className="space-y-1">
          <div className="flex items-center justify-between border-b border-black pb-0.5">
            <h2 className="font-mono text-[9px] font-bold uppercase tracking-[0.18em]">
              Inventário ({agent.inventory.length})
            </h2>
            <span className="font-mono text-[9px]">
              Carga: {load.usedSpaces}/{load.maxSpaces} esp. · Cat I:{" "}
              {load.categoryCounts[1]}/{load.categoryLimits[1]} · Cat II:{" "}
              {load.categoryCounts[2]}/{load.categoryLimits[2]} · Cat III:{" "}
              {load.categoryCounts[3]}/{load.categoryLimits[3]} · Cat IV:{" "}
              {load.categoryCounts[4]}/{load.categoryLimits[4]}
            </span>
          </div>
          {agent.inventory.length === 0 ? (
            <p className="text-neutral-500 italic">Inventário vazio.</p>
          ) : (
            <table className="w-full border-collapse text-left font-mono text-[9px]">
              <thead>
                <tr className="border-b border-black">
                  <th className="py-0.5">Item</th>
                  <th className="py-0.5">Cat.</th>
                  <th className="py-0.5">Esp.</th>
                  <th className="py-0.5">Modificações / Maldições</th>
                </tr>
              </thead>
              <tbody>
                {agent.inventory.map((it) => {
                  const finalCat = calculateItemFinalCategory(
                    it,
                    agent.organization
                  );
                  const extras = [
                    ...(it.modifications ?? []).map((m) => m.name),
                    ...(it.curses ?? []).map((c) => `${c.name} (${c.element})`),
                  ].join(", ");
                  return (
                    <tr key={it.id} className="border-b border-neutral-200">
                      <td className="py-0.5 font-bold">
                        {it.name}
                        {it.quantity > 1 ? ` ×${it.quantity}` : ""}
                      </td>
                      <td className="py-0.5">{ROMAN[finalCat]}</td>
                      <td className="py-0.5">{it.spaces * it.quantity}</td>
                      <td className="py-0.5 text-neutral-600">{extras || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Anotações */}
        {(agent.description.objective || agent.description.notes) && (
          <div className="space-y-1 border-t border-black pt-2">
            {agent.description.objective && (
              <p>
                <strong>Objetivo:</strong> {agent.description.objective}
              </p>
            )}
            {agent.description.notes && (
              <p>
                <strong>Anotações:</strong> {agent.description.notes}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
});
