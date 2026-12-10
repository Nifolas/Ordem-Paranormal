"use client";

import React, { useEffect, useRef } from "react";
import { useTheme, type VeraThemeId } from "@/components/providers/ThemeProvider";
import { ParanormalBackground } from "@/components/layout/ParanormalBackground";
import { ThemeIconicSymbol } from "@/components/ui/ThemeIconicSymbol";

type ElementalKey = "sangue" | "morte" | "conhecimento" | "energia" | "medo";

function MaskedSymbol({
  url,
  color,
  className,
  style,
}: {
  url: string;
  color: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      className={className}
      style={{
        display: "block",
        backgroundColor: color,
        maskImage: `url(${url})`,
        WebkitMaskImage: `url(${url})`,
        maskSize: "contain",
        WebkitMaskSize: "contain",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
        ...style,
      }}
    />
  );
}

/**
 * Grade arquitetônica ultra-sutil (opacity 0.04) com fade radial para as bordas
 * + feixe volumétrico de luz no topo irradiando de trás da Navbar.
 */
function StudioAtmosphereBase({ spotlightColor }: { spotlightColor: string }) {
  return (
    <>
      {/* Feixe volumétrico radial no topo da página */}
      <div
        className="absolute inset-x-0 -top-24 h-[520px] pointer-events-none"
        style={{
          background: `radial-gradient(ellipse 68% 58% at 50% 0%, ${spotlightColor} 0%, transparent 72%)`,
        }}
      />

      {/* Grade arquitetônica ultra-sutil com fade radial */}
      <div
        className="absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.65) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.65) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 25%, #000 18%, transparent 82%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 50% 25%, #000 18%, transparent 82%)",
        }}
      />

      {/* Vinheta radial suave no centro para legibilidade de títulos e botões */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 66% 64% at 50% 40%, color-mix(in srgb, var(--bg-base) 52%, transparent) 0%, transparent 100%)",
        }}
      />
    </>
  );
}

const SIGIL_CHARS = ["◈", "⟐", "⟁", "⧖", "⧗", "❖", "⟠", "⧍", "⟑", "⬦", "⟕", "⟖"];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  speed: number;
  color: string;
  glyph?: string;
}

interface LightningBolt {
  points: { x: number; y: number }[];
  branch?: { x: number; y: number }[];
  color: string;
  life: number;
  maxLife: number;
}

function createLightningBolt(w: number, h: number): LightningBolt {
  const fromLeft = Math.random() < 0.5;
  const fromTop = Math.random() < 0.6;
  const startX = fromLeft
    ? Math.random() * (w * 0.22)
    : w - Math.random() * (w * 0.22);
  const startY = fromTop ? 0 : h * (0.55 + Math.random() * 0.35);
  const segments = 7 + Math.floor(Math.random() * 4);
  const dx = fromLeft ? 28 + Math.random() * 24 : -(28 + Math.random() * 24);
  const dy = fromTop ? 26 + Math.random() * 22 : -(20 + Math.random() * 20);

  const points: { x: number; y: number }[] = [{ x: startX, y: startY }];
  let cx = startX;
  let cy = startY;
  for (let i = 0; i < segments; i++) {
    cx += dx + (Math.random() - 0.5) * 42;
    cy += dy + (Math.random() - 0.5) * 30;
    points.push({ x: cx, y: cy });
  }

  const mid = points[Math.floor(points.length / 2)];
  const branch: { x: number; y: number }[] = [
    { x: mid.x, y: mid.y },
    {
      x: mid.x + dx * 0.9 + (Math.random() - 0.5) * 38,
      y: mid.y + dy * 0.4 + (Math.random() - 0.5) * 32,
    },
    {
      x: mid.x + dx * 1.5 + (Math.random() - 0.5) * 50,
      y: mid.y + dy * 0.8 + (Math.random() - 0.5) * 42,
    },
  ];

  const palette = ["#22D3EE", "#A855F7", "#EC4899", "#34D399"];
  return {
    points,
    branch,
    color: palette[Math.floor(Math.random() * palette.length)],
    life: 0,
    maxLife: 15 + Math.floor(Math.random() * 7),
  };
}

function drawSpiral(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  maxR: number,
  rotation: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.beginPath();
  const turns = 4.6;
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    const r = 10 + t * (maxR - 10);
    const x = r * Math.cos(angle);
    const y = r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = `rgba(244, 244, 245, ${alpha})`;
  ctx.lineWidth = 1.15;
  ctx.shadowColor = "rgba(244, 244, 245, 0.22)";
  ctx.shadowBlur = 8;
  ctx.stroke();
  ctx.restore();
}

function ElementalCanvas({
  element,
  animated,
}: {
  element: ElementalKey;
  animated: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const isMobileDevice =
      typeof window !== "undefined" &&
      window.matchMedia?.("(max-width: 768px), (pointer: coarse)").matches;
    const shouldAnimate = animated && !prefersReduced;
    const useShadows = !isMobileDevice;

    const dpr = isMobileDevice
      ? Math.min(window.devicePixelRatio || 1, 1.5)
      : 1;
    let w = document.documentElement.clientWidth || window.innerWidth;
    let h = isMobileDevice
      ? Math.max(window.innerHeight, window.screen?.height || window.innerHeight)
      : window.innerHeight;
    let lastWidth = w;

    const applyCanvasSize = (nextW: number, nextH: number) => {
      w = nextW;
      h = nextH;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    applyCanvasSize(w, h);

    const handleResize = () => {
      const nextW = document.documentElement.clientWidth || window.innerWidth;
      // No mobile, ignora resize apenas de altura causado pela barra de URL do navegador
      if (isMobileDevice && Math.abs(nextW - lastWidth) < 8) return;
      lastWidth = nextW;
      const nextH = isMobileDevice
        ? Math.max(window.innerHeight, window.screen?.height || window.innerHeight)
        : window.innerHeight;
      applyCanvasSize(nextW, nextH);
    };
    window.addEventListener("resize", handleResize, { passive: true });

    // Pausa imediata durante scroll no mobile para manter 60fps de rolagem
    let isScrolling = false;
    let scrollTimer: number | null = null;
    const handleScroll = () => {
      if (!isMobileDevice) return;
      isScrolling = true;
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        isScrolling = false;
      }, 180);
    };
    if (isMobileDevice) {
      window.addEventListener("scroll", handleScroll, { passive: true, capture: true });
    }

    const particles: Particle[] = [];
    if (element === "sangue") {
      const colors = ["#EF4444", "#DC2626", "#B91C1C", "#F87171"];
      const count = isMobileDevice ? 10 : 36;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22,
          vy: -(0.3 + Math.random() * 0.7),
          size: 1.6 + Math.random() * 2.8,
          alpha: 0.2 + Math.random() * 0.42,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.02,
          color: colors[i % colors.length],
        });
      }
    } else if (element === "morte") {
      const colors = ["#F4F4F5", "#D4D4D8", "#A1A1AA"];
      const count = isMobileDevice ? 12 : 46;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: 0.14 + Math.random() * 0.32,
          vy: 0.32 + Math.random() * 0.75,
          size: 1.1 + Math.random() * 2,
          alpha: 0.16 + Math.random() * 0.38,
          phase: Math.random() * Math.PI * 2,
          speed: 0.012 + Math.random() * 0.018,
          color: colors[i % colors.length],
        });
      }
    } else if (element === "conhecimento") {
      const colors = ["#FACC15", "#FDE047", "#EAB308"];
      const count = isMobileDevice ? 10 : 30;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.12,
          vy: -(0.16 + Math.random() * 0.34),
          size: 12 + Math.random() * 10,
          alpha: 0.16 + Math.random() * 0.32,
          phase: Math.random() * Math.PI * 2,
          speed: 0.011 + Math.random() * 0.014,
          color: colors[i % colors.length],
          glyph: SIGIL_CHARS[i % SIGIL_CHARS.length],
        });
      }
    } else if (element === "energia") {
      const colors = ["#A855F7", "#EC4899", "#22D3EE", "#34D399"];
      const count = isMobileDevice ? 10 : 34;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.85,
          vy: (Math.random() - 0.5) * 0.85,
          size: 1.5 + Math.random() * 2.4,
          alpha: 0.25 + Math.random() * 0.44,
          phase: Math.random() * Math.PI * 2,
          speed: 0.038 + Math.random() * 0.038,
          color: colors[i % colors.length],
        });
      }
    } else if (element === "medo") {
      if (!isMobileDevice) {
        for (let i = 0; i < 14; i++) {
          particles.push({
            x: Math.random() * w,
            y: h * (0.32 + Math.random() * 0.7),
            vx: (i % 2 === 0 ? 1 : -1) * (0.2 + Math.random() * 0.32),
            vy: -(0.08 + Math.random() * 0.16),
            size: 170 + Math.random() * 200,
            alpha: 0.065 + Math.random() * 0.06,
            phase: Math.random() * Math.PI * 2,
            speed: 0.006 + Math.random() * 0.008,
            color: i % 2 === 0 ? "103, 232, 249" : "148, 163, 184",
            glyph: "fog",
          });
        }
      }
      const emberCount = isMobileDevice ? 10 : 22;
      for (let i = 0; i < emberCount; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22,
          vy: -(0.2 + Math.random() * 0.42),
          size: 1.3 + Math.random() * 2,
          alpha: 0.18 + Math.random() * 0.32,
          phase: Math.random() * Math.PI * 2,
          speed: 0.014 + Math.random() * 0.018,
          color: i % 2 === 0 ? "#67E8F9" : "#E2E8F0",
        });
      }
    }

    let bolts: LightningBolt[] = [];
    let nextBoltIn = 95 + Math.floor(Math.random() * 120);
    let tick = 0;
    let rafId = 0;
    let lastFrameTime = 0;
    const minFrameMs = isMobileDevice ? 1000 / 24 : 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, w, h);
      tick += 1;

      if (element === "sangue") {
        for (const p of particles) {
          p.phase += p.speed;
          p.x += p.vx + Math.sin(p.phase) * 0.32;
          p.y += p.vy;
          if (p.y < -12) {
            p.y = h + 12;
            p.x = Math.random() * w;
          }
          ctx.save();
          ctx.globalAlpha = p.alpha * (0.7 + 0.3 * Math.sin(p.phase * 2));
          ctx.fillStyle = p.color;
          if (useShadows) {
            ctx.shadowColor = "#DC2626";
            ctx.shadowBlur = 10;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (element === "morte") {
        if (!isMobileDevice) {
          drawSpiral(ctx, w * 0.11, h * 0.18, 210, tick * 0.0028, 0.2);
          drawSpiral(ctx, w * 0.89, h * 0.82, 230, -tick * 0.002, 0.17);
          drawSpiral(ctx, w * 0.5, h * 0.5, 330, -tick * 0.001, 0.075);
        }

        for (const p of particles) {
          p.phase += p.speed;
          p.x += p.vx + Math.sin(p.phase) * 0.42;
          p.y += p.vy;
          if (p.y > h + 10) {
            p.y = -10;
            p.x = Math.random() * w;
          }
          if (p.x > w + 10) p.x = -10;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (element === "conhecimento") {
        for (const p of particles) {
          p.phase += p.speed;
          p.x += p.vx + Math.sin(p.phase) * 0.14;
          p.y += p.vy;
          if (p.y < -24) {
            p.y = h + 24;
            p.x = Math.random() * w;
          }
          const pulse = 0.2 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin(p.phase), 2);
          ctx.save();
          ctx.globalAlpha = p.alpha * pulse;
          ctx.fillStyle = p.color;
          if (useShadows) {
            ctx.shadowColor = "#FACC15";
            ctx.shadowBlur = 12;
          }
          ctx.font = `${Math.round(p.size)}px monospace`;
          ctx.fillText(p.glyph ?? "◈", p.x, p.y);
          ctx.restore();
        }
      } else if (element === "energia") {
        for (const p of particles) {
          p.phase += p.speed;
          p.x += p.vx + Math.cos(p.phase * 1.7) * 0.45;
          p.y += p.vy + Math.sin(p.phase * 1.3) * 0.45;
          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;
          if (p.y < -10) p.y = h + 10;
          if (p.y > h + 10) p.y = -10;

          ctx.save();
          ctx.globalAlpha = p.alpha * (0.65 + 0.35 * Math.sin(p.phase * 3));
          ctx.fillStyle = p.color;
          if (useShadows) {
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (shouldAnimate && !isMobileDevice) {
          nextBoltIn -= 1;
          if (nextBoltIn <= 0) {
            bolts.push(createLightningBolt(w, h));
            nextBoltIn = 155 + Math.floor(Math.random() * 145);
          }
        }
        bolts = bolts.filter((b) => b.life < b.maxLife);
        for (const b of bolts) {
          b.life += 1;
          const fade = 1 - b.life / b.maxLife;
          ctx.save();
          ctx.globalAlpha = fade * 0.58;
          ctx.strokeStyle = b.color;
          ctx.lineWidth = 1.6;
          if (useShadows) {
            ctx.shadowColor = b.color;
            ctx.shadowBlur = 14;
          }
          ctx.beginPath();
          b.points.forEach((pt, idx) =>
            idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)
          );
          ctx.stroke();

          if (b.branch) {
            ctx.lineWidth = 1;
            ctx.beginPath();
            b.branch.forEach((pt, idx) =>
              idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)
            );
            ctx.stroke();
          }
          ctx.restore();
        }
      } else if (element === "medo") {
        for (const p of particles) {
          p.phase += p.speed;
          p.x += p.vx;
          p.y += p.vy;
          if (p.glyph === "fog") {
            if (p.x < -p.size) p.x = w + p.size;
            if (p.x > w + p.size) p.x = -p.size;
            if (p.y < -p.size) p.y = h + p.size * 0.4;
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            grad.addColorStop(0, `rgba(${p.color}, ${p.alpha})`);
            grad.addColorStop(0.55, `rgba(${p.color}, ${p.alpha * 0.45})`);
            grad.addColorStop(1, `rgba(${p.color}, 0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          } else {
            if (p.y < -10) {
              p.y = h + 10;
              p.x = Math.random() * w;
            }
            ctx.save();
            ctx.globalAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.phase * 2));
            ctx.fillStyle = p.color;
            if (useShadows) {
              ctx.shadowColor = "#67E8F9";
              ctx.shadowBlur = 8;
            }
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }
    };

    renderFrame();

    const loop = (now: number) => {
      const modalOpen = document.documentElement.hasAttribute("data-modal-open");
      if (!document.hidden && !modalOpen && !isScrolling) {
        if (minFrameMs === 0 || now - lastFrameTime >= minFrameMs) {
          lastFrameTime = now;
          renderFrame();
        }
      }
      rafId = window.requestAnimationFrame(loop);
    };

    if (shouldAnimate) {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      if (isMobileDevice) {
        window.removeEventListener("scroll", handleScroll, true);
      }
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [element, animated]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-[100lvh] z-0 pointer-events-none select-none vera-no-print"
    />
  );
}

const VIGNETTE_WRAPPER_STYLE: React.CSSProperties = {
  maskImage: "radial-gradient(circle at center, #000 45%, transparent 86%)",
  WebkitMaskImage:
    "radial-gradient(circle at center, #000 45%, transparent 86%)",
};

function SangueScene({ animated }: { animated: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="vera-background-symbols fixed inset-0 w-full h-[100lvh] z-0 overflow-hidden pointer-events-none select-none vera-no-print"
    >
      <StudioAtmosphereBase spotlightColor="rgba(220, 38, 38, 0.22)" />

      {/* Pulso carmesim orgânico nas bordas (apenas tablet/desktop) */}
      <div
        className="hidden md:block vera-anim-blood-heartbeat absolute -top-24 -left-24 h-[520px] w-[520px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(220,38,38,0.3) 0%, rgba(127,29,29,0.12) 50%, transparent 74%)",
        }}
      />
      <div
        className="hidden md:block vera-anim-blood-heartbeat absolute -bottom-28 -right-24 h-[540px] w-[540px] rounded-full blur-3xl"
        style={{
          animationDelay: "-1.9s",
          background:
            "radial-gradient(circle, rgba(239,68,68,0.26) 0%, rgba(127,29,29,0.1) 50%, transparent 74%)",
        }}
      />

      <ElementalCanvas element="sangue" animated={animated} />

      {/* Símbolo principal: no mobile apenas este símbolo discreto no canto superior direito */}
      <div
        className="vera-bg-symbol vera-anim-blood-heartbeat absolute top-[72px] -right-11 md:-top-6 md:-right-8 aspect-square max-w-none h-44 w-44 md:h-[clamp(220px,24vw,360px)] md:w-[clamp(220px,24vw,360px)]"
        style={{
          filter:
            "drop-shadow(0 0 18px rgba(239,68,68,0.65)) drop-shadow(0 0 40px rgba(220,38,38,0.34))",
        }}
      >
        <div className="h-full w-full aspect-square" style={VIGNETTE_WRAPPER_STYLE}>
          <MaskedSymbol
            url="/symbols/geral/sangue.png"
            color="#EF4444"
            className="h-full w-full aspect-square"
            style={{
              opacity: 0.34,
              transform: "rotate(12deg)",
            }}
          />
        </div>
      </div>

      {/* Símbolo secundário: apenas em Tablet/Desktop (oculto no mobile para zero colisão) */}
      <div
        className="hidden md:block vera-bg-symbol vera-anim-blood-heartbeat absolute -bottom-6 -left-6 aspect-square max-w-none md:h-[clamp(170px,18vw,260px)] md:w-[clamp(170px,18vw,260px)]"
        style={{
          animationDelay: "-1.9s",
          filter:
            "drop-shadow(0 0 18px rgba(239,68,68,0.6)) drop-shadow(0 0 36px rgba(220,38,38,0.3))",
        }}
      >
        <div className="h-full w-full aspect-square" style={VIGNETTE_WRAPPER_STYLE}>
          <ThemeIconicSymbol
            entity="sangue"
            color="#EF4444"
            className="h-full w-full aspect-square"
            style={{ opacity: 0.3 }}
          />
        </div>
      </div>
    </div>
  );
}

function MorteScene({ animated }: { animated: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="vera-background-symbols fixed inset-0 w-full h-[100lvh] z-0 overflow-hidden pointer-events-none select-none vera-no-print"
    >
      <StudioAtmosphereBase spotlightColor="rgba(244, 244, 245, 0.11)" />
      <ElementalCanvas element="morte" animated={animated} />

      {/* Símbolo principal: no mobile apenas este símbolo discreto no canto superior direito */}
      <div
        className="vera-bg-symbol absolute top-[72px] -right-11 md:top-10 md:left-6 md:right-auto aspect-square max-w-none h-44 w-44 md:h-[clamp(190px,20vw,260px)] md:w-[clamp(190px,20vw,260px)]"
        style={VIGNETTE_WRAPPER_STYLE}
      >
        <MaskedSymbol
          url="/symbols/geral/morte.png"
          color="#F4F4F5"
          className="h-full w-full aspect-square"
          style={{
            opacity: 0.24,
            filter: "drop-shadow(0 0 22px rgba(244,244,245,0.22))",
          }}
        />
      </div>

      {/* Símbolo secundário Santo Berço: apenas em Tablet/Desktop */}
      <div
        className="hidden md:block vera-bg-symbol vera-anim-death-spiral-ccw absolute bottom-6 right-6 aspect-square max-w-none md:h-[clamp(180px,19vw,260px)] md:w-[clamp(180px,19vw,260px)]"
        style={{
          filter: "drop-shadow(0 0 20px rgba(244,244,245,0.24))",
        }}
      >
        <div className="h-full w-full aspect-square" style={VIGNETTE_WRAPPER_STYLE}>
          <ThemeIconicSymbol
            entity="morte"
            color="#F4F4F5"
            className="h-full w-full aspect-square"
            style={{ opacity: 0.22 }}
          />
        </div>
      </div>
    </div>
  );
}

function ConhecimentoScene({ animated }: { animated: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="vera-background-symbols fixed inset-0 w-full h-[100lvh] z-0 overflow-hidden pointer-events-none select-none vera-no-print"
    >
      <StudioAtmosphereBase spotlightColor="rgba(250, 204, 21, 0.16)" />

      {/* Aura dourada sutil (apenas tablet/desktop) */}
      <div
        className="hidden md:block absolute -top-24 right-[-6%] h-[500px] w-[500px] rounded-full blur-3xl opacity-[0.18]"
        style={{
          background:
            "radial-gradient(circle, rgba(250,204,21,0.28) 0%, rgba(234,179,8,0.09) 48%, transparent 74%)",
        }}
      />

      <ElementalCanvas element="conhecimento" animated={animated} />

      {/* Símbolo principal: no mobile apenas este símbolo discreto no canto superior direito */}
      <div
        className="vera-bg-symbol vera-anim-knowledge-sigil absolute top-[72px] -right-11 md:top-8 md:right-6 aspect-square max-w-none h-44 w-44 md:h-[clamp(210px,23vw,340px)] md:w-[clamp(210px,23vw,340px)]"
        style={{
          animationDuration: "11s",
          filter:
            "drop-shadow(0 0 18px rgba(250,204,21,0.65)) drop-shadow(0 0 42px rgba(234,179,8,0.34))",
        }}
      >
        <div className="h-full w-full aspect-square" style={VIGNETTE_WRAPPER_STYLE}>
          <MaskedSymbol
            url="/symbols/geral/conhecimento.png"
            color="#FACC15"
            className="h-full w-full aspect-square"
            style={{ opacity: 0.34 }}
          />
        </div>
      </div>

      {/* Símbolo secundário: apenas em Tablet/Desktop */}
      <div
        className="hidden md:block vera-bg-symbol vera-anim-knowledge-sigil absolute bottom-6 left-6 aspect-square max-w-none md:h-[clamp(170px,18vw,260px)] md:w-[clamp(170px,18vw,260px)]"
        style={{
          animationDuration: "13s",
          animationDelay: "-5s",
          filter:
            "drop-shadow(0 0 18px rgba(250,204,21,0.6)) drop-shadow(0 0 40px rgba(234,179,8,0.3))",
        }}
      >
        <div className="h-full w-full aspect-square" style={VIGNETTE_WRAPPER_STYLE}>
          <ThemeIconicSymbol
            entity="conhecimento"
            color="#FDE047"
            className="h-full w-full aspect-square"
            style={{ opacity: 0.3 }}
          />
        </div>
      </div>
    </div>
  );
}

function EnergiaScene({ animated }: { animated: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="vera-background-symbols fixed inset-0 w-full h-[100lvh] z-0 overflow-hidden pointer-events-none select-none vera-no-print"
    >
      <StudioAtmosphereBase spotlightColor="rgba(168, 85, 247, 0.2)" />

      {/* Scanlines tecnológicas ultra-discretas */}
      <div
        className="hidden md:block absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(168,85,247,0.75) 0px, rgba(168,85,247,0.75) 1px, transparent 1px, transparent 4px)",
        }}
      />

      {/* Aurora neon mutável nas bordas (apenas tablet/desktop) */}
      <div
        className="hidden md:block vera-anim-energy-hue absolute -top-24 -left-16 h-[500px] w-[500px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(168,85,247,0.34) 0%, rgba(236,72,153,0.18) 50%, transparent 74%)",
        }}
      />
      <div
        className="hidden md:block vera-anim-energy-hue absolute -bottom-24 -right-16 h-[520px] w-[520px] rounded-full blur-3xl"
        style={{
          animationDelay: "-9s",
          background:
            "radial-gradient(circle, rgba(34,211,238,0.28) 0%, rgba(16,185,129,0.16) 50%, transparent 74%)",
        }}
      />

      <ElementalCanvas element="energia" animated={animated} />

      {/* Símbolo principal: no mobile apenas este símbolo discreto no canto superior direito */}
      <div
        className="vera-bg-symbol absolute top-[72px] -right-11 md:top-10 md:right-6 aspect-square max-w-none h-44 w-44 md:h-[clamp(210px,23vw,340px)] md:w-[clamp(210px,23vw,340px)]"
        style={{
          filter:
            "drop-shadow(0 0 18px rgba(168,85,247,0.7)) drop-shadow(0 0 42px rgba(34,211,238,0.36))",
        }}
      >
        <div className="relative h-full w-full aspect-square" style={VIGNETTE_WRAPPER_STYLE}>
          <div className="hidden md:block vera-anim-energy-glitch-cyan absolute inset-0">
            <MaskedSymbol
              url="/symbols/geral/energia.png"
              color="#22D3EE"
              className="h-full w-full aspect-square"
              style={{ opacity: 0.34, transform: "rotate(-12deg)" }}
            />
          </div>
          <div className="vera-anim-energy-glitch absolute inset-0">
            <MaskedSymbol
              url="/symbols/geral/energia.png"
              color="#C084FC"
              className="h-full w-full aspect-square"
              style={{
                opacity: 0.36,
                transform: "rotate(-12deg)",
              }}
            />
          </div>
        </div>
      </div>

      {/* Símbolo secundário: apenas em Tablet/Desktop */}
      <div
        className="hidden md:block vera-bg-symbol absolute bottom-6 left-6 aspect-square max-w-none md:h-[clamp(170px,18vw,250px)] md:w-[clamp(170px,18vw,250px)]"
        style={{
          filter:
            "drop-shadow(0 0 18px rgba(168,85,247,0.65)) drop-shadow(0 0 38px rgba(34,211,238,0.34))",
        }}
      >
        <div className="h-full w-full aspect-square" style={VIGNETTE_WRAPPER_STYLE}>
          <ThemeIconicSymbol
            entity="energia"
            color="#22D3EE"
            className="h-full w-full aspect-square"
            style={{ opacity: 0.3 }}
          />
        </div>
      </div>
    </div>
  );
}

function MedoScene({ animated }: { animated: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="vera-background-symbols fixed inset-0 w-full h-[100lvh] z-0 overflow-hidden pointer-events-none select-none vera-no-print"
    >
      <StudioAtmosphereBase spotlightColor="rgba(103, 232, 249, 0.16)" />

      {/* Névoa Cinerária irradiando suavemente da base (apenas tablet/desktop) */}
      <div
        className="hidden md:block vera-anim-fear-cineraria absolute bottom-[-12%] inset-x-[-10%] h-[50%] blur-3xl opacity-[0.24]"
        style={{
          background:
            "radial-gradient(ellipse 68% 60% at 50% 90%, rgba(103,232,249,0.28) 0%, rgba(148,163,184,0.16) 52%, transparent 78%)",
        }}
      />

      <ElementalCanvas element="medo" animated={animated} />

      {/* Símbolo principal: no mobile apenas este símbolo discreto no canto superior direito */}
      <div
        className="vera-bg-symbol vera-anim-fear-breathe absolute top-[72px] -right-11 md:right-8 md:top-1/2 md:-translate-y-1/2 aspect-square max-w-none h-44 w-44 md:h-[clamp(210px,23vw,350px)] md:w-[clamp(210px,23vw,350px)]"
        style={{
          filter:
            "drop-shadow(0 0 18px rgba(103,232,249,0.62)) drop-shadow(0 0 42px rgba(34,211,238,0.32))",
        }}
      >
        <div className="h-full w-full aspect-square" style={VIGNETTE_WRAPPER_STYLE}>
          <MaskedSymbol
            url="/symbols/geral/medo.png"
            color="#67E8F9"
            className="h-full w-full aspect-square"
            style={{ opacity: 0.34 }}
          />
        </div>
      </div>

      {/* Símbolo secundário Transcender: apenas em Tablet/Desktop */}
      <div
        className="hidden md:block vera-bg-symbol vera-anim-fear-breathe absolute bottom-6 left-6 aspect-square max-w-none md:h-[clamp(170px,18vw,250px)] md:w-[clamp(170px,18vw,250px)]"
        style={{
          animationDelay: "-8s",
          filter:
            "drop-shadow(0 0 18px rgba(103,232,249,0.58)) drop-shadow(0 0 38px rgba(34,211,238,0.28))",
        }}
      >
        <div className="h-full w-full aspect-square" style={VIGNETTE_WRAPPER_STYLE}>
          <ThemeIconicSymbol
            entity="medo"
            color="#E0F2FE"
            className="h-full w-full aspect-square"
            style={{ opacity: 0.3 }}
          />
        </div>
      </div>
    </div>
  );
}

export function ElementalBackground() {
  const { theme, bgAnimations } = useTheme();
  const activeTheme: VeraThemeId = theme;

  if (activeTheme === "sangue") return <SangueScene animated={bgAnimations} />;
  if (activeTheme === "morte") return <MorteScene animated={bgAnimations} />;
  if (activeTheme === "conhecimento") {
    return <ConhecimentoScene animated={bgAnimations} />;
  }
  if (activeTheme === "energia") return <EnergiaScene animated={bgAnimations} />;
  if (activeTheme === "medo") return <MedoScene animated={bgAnimations} />;

  // Temas "ordem" e "claro": adiciona grade arquitetônica sutil no escuro e preserva símbolos oficiais
  return (
    <>
      {activeTheme === "ordem" && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none vera-no-print"
        >
          <StudioAtmosphereBase spotlightColor="rgba(236, 236, 239, 0.08)" />
        </div>
      )}
      <ParanormalBackground />
    </>
  );
}
