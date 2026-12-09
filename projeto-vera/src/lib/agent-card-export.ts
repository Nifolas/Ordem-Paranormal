import type { Agent, AttributeKey, ParanormalElement } from "@/types/ordem";
import { getClassById } from "@/data/classes";
import { getOriginById } from "@/data/origins";
import {
  calculateCombatStats,
  getAgentEffectiveAttributes,
  getAgentEffectiveVitals,
  resolveAgentPrestigeAndCredit,
} from "@/lib/ordem-rules";

const AFFINITY_PALETTE: Record<
  ParanormalElement | "default",
  { bg: string; accent: string; glow: string; badgeBg: string }
> = {
  Sangue: {
    bg: "#120709",
    accent: "#ef4444",
    glow: "rgba(239, 68, 68, 0.24)",
    badgeBg: "rgba(239, 68, 68, 0.16)",
  },
  Morte: {
    bg: "#070709",
    accent: "#f4f4f5",
    glow: "rgba(244, 244, 245, 0.16)",
    badgeBg: "rgba(244, 244, 245, 0.14)",
  },
  Conhecimento: {
    bg: "#110f08",
    accent: "#facc15",
    glow: "rgba(250, 204, 21, 0.20)",
    badgeBg: "rgba(250, 204, 21, 0.15)",
  },
  Energia: {
    bg: "#0e0917",
    accent: "#a855f7",
    glow: "rgba(168, 85, 247, 0.24)",
    badgeBg: "rgba(168, 85, 247, 0.18)",
  },
  Medo: {
    bg: "#081016",
    accent: "#67e8f9",
    glow: "rgba(103, 232, 249, 0.20)",
    badgeBg: "rgba(103, 232, 249, 0.15)",
  },
  Variável: {
    bg: "#0d0d11",
    accent: "#38bdf8",
    glow: "rgba(56, 189, 248, 0.18)",
    badgeBg: "rgba(56, 189, 248, 0.14)",
  },
  Realidade: {
    bg: "#0c110f",
    accent: "#10b981",
    glow: "rgba(16, 185, 129, 0.18)",
    badgeBg: "rgba(16, 185, 129, 0.14)",
  },
  default: {
    bg: "#0e0e13",
    accent: "#d4d4d8",
    glow: "rgba(212, 212, 216, 0.10)",
    badgeBg: "rgba(255, 255, 255, 0.08)",
  },
};

function loadImageSafe(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Gera e faz download de um cartão PNG 1200×630 compartilhável do Agente
 * (estilo credencial confidencial da Ordo Realitas / V.E.R.A.).
 */
export async function exportAgentCardPng(agent: Agent): Promise<boolean> {
  if (typeof document === "undefined") return false;

  const W = 1200;
  const H = 630;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  const palette =
    (agent.affinityElement && AFFINITY_PALETTE[agent.affinityElement]) ||
    AFFINITY_PALETTE.default;
  const cls = getClassById(agent.classId);
  const origin = getOriginById(agent.originId);
  const trail = cls.trilhas.find((t) => t.id === agent.trilhaId);
  const attrs = getAgentEffectiveAttributes(agent);
  const vitals = getAgentEffectiveVitals(agent);
  const combat = calculateCombatStats(agent);
  const prestige = resolveAgentPrestigeAndCredit(agent);
  const usePd = Boolean(
    agent.optionalRules?.includes("jogando_sem_sanidade")
  );

  // 1. Fundo base + aura radial elemental
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, W, H);

  const aura = ctx.createRadialGradient(W * 0.88, H * 0.5, 40, W * 0.88, H * 0.5, 580);
  aura.addColorStop(0, palette.glow);
  aura.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, W, H);

  // Grade sutil tática
  ctx.strokeStyle = "rgba(255,255,255,0.03)";
  ctx.lineWidth = 1;
  for (let gx = 48; gx < W; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }
  for (let gy = 48; gy < H; gy += 48) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }

  // Moldura externa + barra lateral esquerda da afinidade
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  ctx.fillStyle = palette.accent;
  ctx.fillRect(24, 24, 6, H - 48);

  // 2. Cabeçalho superior
  ctx.fillStyle = "#9A9AA6";
  ctx.font = "600 15px monospace";
  ctx.fillText("ORDO REALITAS  //  CREDENCIAL V.E.R.A.", 60, 74);

  ctx.textAlign = "right";
  ctx.fillStyle = palette.accent;
  ctx.font = "700 16px monospace";
  ctx.fillText(
    `${prestige.patente.toUpperCase()}  ·  NEX ${agent.nex}%`,
    W - 60,
    74
  );
  ctx.textAlign = "left";

  ctx.strokeStyle = "rgba(255,255,255,0.10)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(60, 94);
  ctx.lineTo(W - 60, 94);
  ctx.stroke();

  // 3. Retrato (esquerda)
  const avatarX = 60;
  const avatarY = 126;
  const avatarSize = 210;

  drawRoundedRect(ctx, avatarX, avatarY, avatarSize, avatarSize, 6);
  ctx.fillStyle = "#141418";
  ctx.fill();
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  let drewAvatar = false;
  if (agent.avatar) {
    const img = await loadImageSafe(agent.avatar);
    if (img) {
      ctx.save();
      drawRoundedRect(ctx, avatarX + 2, avatarY + 2, avatarSize - 4, avatarSize - 4, 4);
      ctx.clip();
      const scale = Math.max(
        avatarSize / img.naturalWidth,
        avatarSize / img.naturalHeight
      );
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(
        img,
        avatarX + (avatarSize - dw) / 2,
        avatarY + (avatarSize - dh) / 2,
        dw,
        dh
      );
      ctx.restore();
      drewAvatar = true;
    }
  }

  if (!drewAvatar) {
    // Silhueta tática limpa
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.arc(avatarX + avatarSize / 2, avatarY + 82, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(avatarX + avatarSize / 2, avatarY + 188, 62, Math.PI, 0);
    ctx.fill();
  }

  // 4. Identidade (Nome, Jogador, Classe/Trilha/Origem, Afinidade)
  const infoX = 306;
  ctx.fillStyle = "#F4F4F5";
  ctx.font = "700 46px sans-serif";
  const displayName =
    agent.name.length > 26 ? `${agent.name.slice(0, 25)}…` : agent.name;
  ctx.fillText(displayName, infoX, 174);

  ctx.fillStyle = "#A1A1AA";
  ctx.font = "500 20px sans-serif";
  ctx.fillText(
    `Jogador: ${agent.player || "Agente Independente"}`,
    infoX,
    212
  );

  ctx.fillStyle = "#E4E4E7";
  ctx.font = "600 22px sans-serif";
  const subtitle = [
    cls.name,
    trail?.name,
    origin?.name,
  ]
    .filter(Boolean)
    .join("  ·  ");
  ctx.fillText(subtitle, infoX, 254);

  // Badge de Afinidade / Crédito
  const badgeText = agent.affinityElement
    ? `AFINIDADE · ${agent.affinityElement.toUpperCase()}`
    : `CRÉDITO · ${prestige.creditLimit.toUpperCase()} · ${prestige.prestigePoints} PP`;
  ctx.font = "700 15px monospace";
  const badgeW = ctx.measureText(badgeText).width + 32;
  drawRoundedRect(ctx, infoX, 278, badgeW, 36, 4);
  ctx.fillStyle = palette.badgeBg;
  ctx.fill();
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = palette.accent;
  ctx.fillText(badgeText, infoX + 16, 301);

  // 5. Faixa de Atributos (5 caixas)
  const attrKeys: AttributeKey[] = ["AGI", "FOR", "INT", "PRE", "VIG"];
  const boxY = 382;
  const boxW = 104;
  const boxH = 104;
  const gap = 14;

  attrKeys.forEach((key, i) => {
    const bx = 60 + i * (boxW + gap);
    drawRoundedRect(ctx, bx, boxY, boxW, boxH, 4);
    ctx.fillStyle = "rgba(20, 20, 24, 0.92)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#9A9AA6";
    ctx.font = "700 14px monospace";
    ctx.fillText(key, bx + boxW / 2, boxY + 32);

    ctx.fillStyle = "#F4F4F5";
    ctx.font = "700 40px monospace";
    ctx.fillText(String(attrs[key]), bx + boxW / 2, boxY + 80);
  });

  // 6. Faixa de Vitais & Defesa (4 caixas à direita)
  const vitalsItems = [
    { label: "PV", value: `${agent.status.pv.current}/${vitals.maxPv}`, color: "#f87171" },
    {
      label: usePd ? "PD" : "SAN",
      value: usePd
        ? `${agent.status.pd?.current ?? vitals.maxPd}/${vitals.maxPd}`
        : `${agent.status.san.current}/${vitals.maxSan}`,
      color: "#c084fc",
    },
    { label: "PE", value: `${agent.status.pe.current}/${vitals.maxPe}`, color: "#facc15" },
    { label: "DEF", value: String(combat.defense), color: "#38bdf8" },
  ];

  const vStartX = 670;
  const vW = 112;
  vitalsItems.forEach((v, i) => {
    const vx = vStartX + i * (vW + 12);
    drawRoundedRect(ctx, vx, boxY, vW, boxH, 4);
    ctx.fillStyle = "rgba(20, 20, 24, 0.92)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.14)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#9A9AA6";
    ctx.font = "700 14px monospace";
    ctx.fillText(v.label, vx + vW / 2, boxY + 32);

    ctx.fillStyle = v.color;
    ctx.font = "700 24px monospace";
    ctx.fillText(v.value, vx + vW / 2, boxY + 74);
  });

  // 7. Rodapé da credencial
  ctx.textAlign = "left";
  ctx.fillStyle = "#71717A";
  ctx.font = "500 14px monospace";
  ctx.fillText(
    "V.E.R.A. // Vigilância Especial de Registros Anômalos · Ordem Paranormal RPG v1.2",
    60,
    H - 52
  );

  // Download PNG
  const slug = agent.name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const link = document.createElement("a");
  link.download = `vera-agente-${slug || "dossie"}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
  return true;
}
