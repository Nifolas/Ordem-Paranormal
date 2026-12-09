"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  Backpack,
  BookOpen,
  Command,
  Dices,
  FileText,
  Flame,
  FlaskConical,
  Home,
  Keyboard,
  Map,
  Maximize2,
  Minimize2,
  Palette,
  Plus,
  Search,
  Skull,
  User,
  Users,
  X,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { useTheme, VERA_THEMES } from "@/components/providers/ThemeProvider";
import { BASE_RITUALS } from "@/data/rituals";
import { BASE_ITEMS } from "@/data/equipment";
import { rollDiceFormula } from "@/lib/ordem-rules";
import { pushAppToast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { Modal } from "@/components/ui/primitives";

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  subtitle?: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

const DICE_FORMULA_RE = /^\s*(\d{1,2}d\d{1,3}(?:\s*[+-]\s*\d{1,3})?)\s*$/i;

function isTypingInField(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    el.isContentEditable
  );
}

export function openCommandPalette(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("vera:open-command-palette"));
  }
}

export function toggleVeraFocusMode(): boolean {
  if (typeof document === "undefined") return false;
  const root = document.documentElement;
  const next = root.dataset.focusMode !== "on";
  root.dataset.focusMode = next ? "on" : "off";
  window.dispatchEvent(
    new CustomEvent("vera:focus-mode-change", { detail: next })
  );
  return next;
}

export function CommandPalette() {
  const router = useRouter();
  const {
    agents,
    campaigns,
    quickRollerOpen,
    setQuickRollerOpen,
    pushRoll,
  } = useAppStore();
  const { theme, setTheme } = useTheme();

  const [open, setOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const toggleFocus = useCallback(() => {
    const next = toggleVeraFocusMode();
    setFocusMode(next);
    pushAppToast({
      variant: "info",
      title: next ? "Modo Mesa / Foco ativado" : "Modo Foco desativado",
      description: next ? "Pressione F ou clique no topo para sair." : undefined,
      durationMs: 2500,
    });
  }, []);

  useEffect(() => {
    const onOpenEvent = () => {
      setOpen(true);
      setQuery("");
      setActiveIndex(0);
    };
    const onFocusSync = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      setFocusMode(Boolean(detail));
    };
    window.addEventListener("vera:open-command-palette", onOpenEvent);
    window.addEventListener("vera:focus-mode-change", onFocusSync);
    return () => {
      window.removeEventListener("vera:open-command-palette", onOpenEvent);
      window.removeEventListener("vera:focus-mode-change", onFocusSync);
    };
  }, []);

  // Atalhos globais: Ctrl+K, ?, R (Rolador), F (Modo Foco)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          if (next) {
            setQuery("");
            setActiveIndex(0);
          }
          return next;
        });
        return;
      }

      if (open) {
        if (e.key === "Escape") {
          e.preventDefault();
          setOpen(false);
        }
        return;
      }

      if (isTypingInField(e.target)) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "?") {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
      } else if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        setQuickRollerOpen(!quickRollerOpen);
      } else if (e.key.toLowerCase() === "f") {
        e.preventDefault();
        toggleFocus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, quickRollerOpen, setQuickRollerOpen, toggleFocus]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const list: PaletteItem[] = [];

    // 1. Rolagem rápida direta por fórmula (ex.: 2d20+5, 3d6)
    const diceMatch = query.match(DICE_FORMULA_RE);
    if (diceMatch) {
      const formula = diceMatch[1].replace(/\s+/g, "");
      list.push({
        id: `roll-${formula}`,
        group: "Rolagem Instantânea",
        label: `Rolar ${formula}`,
        subtitle: "Executa imediatamente no Rolador V.E.R.A.",
        icon: <Dices className="h-4 w-4 text-amber-300" />,
        onSelect: () => {
          const res = rollDiceFormula({ formula });
          pushRoll({
            actorName: "Paleta Rápida",
            label: `Rolagem ${formula}`,
            kind: "free",
            formula,
            diceRolled: res.diceRolled,
            mode: "sum",
            bonus: res.bonus,
            total: res.total,
          });
          setOpen(false);
        },
      });
    }

    // 2. Agentes do usuário
    for (const ag of agents) {
      if (
        !q ||
        ag.name.toLowerCase().includes(q) ||
        ag.patente.toLowerCase().includes(q)
      ) {
        list.push({
          id: `agent-${ag.id}`,
          group: "Meus Agentes",
          label: ag.name,
          subtitle: `${ag.patente} · NEX ${ag.nex}%`,
          icon: <Users className="h-4 w-4 text-sky-400" />,
          onSelect: () => {
            router.push(`/agente/${ag.id}`);
            setOpen(false);
          },
        });
      }
    }

    // 3. Campanhas
    for (const c of campaigns) {
      if (!q || c.name.toLowerCase().includes(q)) {
        list.push({
          id: `camp-${c.id}`,
          group: "Campanhas",
          label: c.name,
          subtitle: "Abrir Escudo do Mestre",
          icon: <Map className="h-4 w-4 text-emerald-400" />,
          onSelect: () => {
            router.push(`/campanhas/${c.id}`);
            setOpen(false);
          },
        });
      }
    }

    // 4. Navegação rápida
    const navEntries: {
      id: string;
      label: string;
      subtitle: string;
      href: string;
      icon: React.ReactNode;
    }[] = [
      { id: "nav-home", label: "Início", subtitle: "Página principal", href: "/", icon: <Home className="h-4 w-4" /> },
      { id: "nav-agentes", label: "Meus Agentes", subtitle: "Lista de fichas", href: "/agentes", icon: <Users className="h-4 w-4" /> },
      { id: "nav-novo", label: "Criar Novo Agente", subtitle: "Wizard guiado", href: "/agentes/novo", icon: <Plus className="h-4 w-4" /> },
      { id: "nav-camp", label: "Campanhas", subtitle: "Mesas e Escudo do Mestre", href: "/campanhas", icon: <Map className="h-4 w-4" /> },
      { id: "nav-docs", label: "Documentos & Handouts", subtitle: "Gerador de pistas", href: "/documentos", icon: <FileText className="h-4 w-4" /> },
      { id: "nav-comp", label: "Compêndio", subtitle: "Origens, poderes, rituais e itens", href: "/compendio", icon: <BookOpen className="h-4 w-4" /> },
      { id: "nav-best", label: "Bestiário & Ameaças", subtitle: "Criaturas e Relíquias", href: "/ameacas", icon: <Skull className="h-4 w-4" /> },
      { id: "nav-hb", label: "Oficina Homebrew", subtitle: "Conteúdo customizado", href: "/homebrew", icon: <FlaskConical className="h-4 w-4" /> },
      { id: "nav-conta", label: "Minha Conta", subtitle: "Perfil, avatar e sincronização", href: "/conta", icon: <User className="h-4 w-4" /> },
    ];
    for (const nav of navEntries) {
      if (
        !q ||
        nav.label.toLowerCase().includes(q) ||
        nav.subtitle.toLowerCase().includes(q)
      ) {
        list.push({
          id: nav.id,
          group: "Navegação",
          label: nav.label,
          subtitle: nav.subtitle,
          icon: nav.icon,
          onSelect: () => {
            router.push(nav.href);
            setOpen(false);
          },
        });
      }
    }

    // 5. Busca rápida no Compêndio (quando o usuário digita 2+ letras)
    if (q.length >= 2) {
      const rituals = BASE_RITUALS.filter((r) =>
        r.name.toLowerCase().includes(q)
      ).slice(0, 4);
      for (const r of rituals) {
        list.push({
          id: `comp-rit-${r.id}`,
          group: "Compêndio · Rituais",
          label: r.name,
          subtitle: `${r.element} · ${r.circle}º Círculo`,
          icon: <Flame className="h-4 w-4 text-purple-400" />,
          onSelect: () => {
            router.push(`/compendio?sec=rituais&q=${encodeURIComponent(r.name)}`);
            setOpen(false);
          },
        });
      }

      const eqs = BASE_ITEMS.filter((it) =>
        it.name.toLowerCase().includes(q)
      ).slice(0, 4);
      for (const it of eqs) {
        list.push({
          id: `comp-it-${it.id}`,
          group: "Compêndio · Equipamentos",
          label: it.name,
          subtitle: `Categoria ${it.category} · ${it.spaces} esp.`,
          icon: <Backpack className="h-4 w-4 text-orange-400" />,
          onSelect: () => {
            router.push(
              `/compendio?sec=equipamentos&q=${encodeURIComponent(it.name)}`
            );
            setOpen(false);
          },
        });
      }
    }

    // 6. Ações do Sistema
    const actions: PaletteItem[] = [
      {
        id: "act-focus",
        group: "Ações",
        label: focusMode ? "Sair do Modo Mesa / Foco" : "Ativar Modo Mesa / Foco",
        subtitle: "Oculta barra superior e rodapé (atalho F)",
        icon: focusMode ? (
          <Minimize2 className="h-4 w-4 text-emerald-400" />
        ) : (
          <Maximize2 className="h-4 w-4 text-emerald-400" />
        ),
        onSelect: () => {
          toggleFocus();
          setOpen(false);
        },
      },
      {
        id: "act-roller",
        group: "Ações",
        label: "Abrir Rolador Rápido de Dados",
        subtitle: "Atalho R",
        icon: <Dices className="h-4 w-4 text-amber-300" />,
        onSelect: () => {
          setQuickRollerOpen(true);
          setOpen(false);
        },
      },
      {
        id: "act-shortcuts",
        group: "Ações",
        label: "Ver Atalhos de Teclado",
        subtitle: "Atalho ?",
        icon: <Keyboard className="h-4 w-4 text-zinc-300" />,
        onSelect: () => {
          setOpen(false);
          setShortcutsOpen(true);
        },
      },
    ];
    for (const act of actions) {
      if (
        !q ||
        act.label.toLowerCase().includes(q) ||
        (act.subtitle?.toLowerCase().includes(q) ?? false)
      ) {
        list.push(act);
      }
    }

    // 7. Trocar Tema Elemental
    for (const t of VERA_THEMES) {
      if (
        !q ||
        t.label.toLowerCase().includes(q) ||
        "tema".includes(q) ||
        t.subtitle.toLowerCase().includes(q)
      ) {
        list.push({
          id: `theme-${t.id}`,
          group: "Temas",
          label: `Tema: ${t.label}`,
          subtitle: theme === t.id ? "Ativo agora" : t.subtitle,
          icon: <Palette className="h-4 w-4" style={{ color: t.swatch }} />,
          onSelect: () => {
            setTheme(t.id);
            pushAppToast({
              variant: "info",
              title: `Tema alterado para ${t.label}`,
              durationMs: 2200,
            });
            setOpen(false);
          },
        });
      }
    }

    return list;
  }, [
    query,
    agents,
    campaigns,
    router,
    focusMode,
    toggleFocus,
    setQuickRollerOpen,
    theme,
    setTheme,
    pushRoll,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (items.length > 0 ? (prev + 1) % items.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        items.length > 0 ? (prev - 1 + items.length) % items.length : 0
      );
    } else if (e.key === "Enter" && items[activeIndex]) {
      e.preventDefault();
      items[activeIndex].onSelect();
    }
  };

  return (
    <>
      {/* Botão flutuante discreto para sair do Modo Foco */}
      {focusMode && (
        <button
          type="button"
          onClick={toggleFocus}
          className="vera-no-print fixed right-4 top-3 z-[150] inline-flex items-center gap-1.5 rounded-[3px] border border-[#3E3E4B] bg-[#141418]/95 px-2.5 py-1.5 font-mono text-[11px] font-medium text-[#ECECEF] shadow-lg hover:border-[#ECECEF] transition-colors"
          title="Sair do Modo Foco (F)"
        >
          <Minimize2 className="h-3.5 w-3.5" />
          <span>Sair do Foco</span>
          <kbd className="rounded-[2px] border border-[#3E3E4B] bg-[#1B1B21] px-1 text-[10px] text-[#9A9AA6]">
            F
          </kbd>
        </button>
      )}

      {/* Paleta de Comandos (Ctrl+K) */}
      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[160] flex items-start justify-center bg-black/75 p-3 pt-[12vh] overscroll-contain"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setOpen(false);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Paleta de Comandos V.E.R.A."
              className="vera-modal-enter w-full max-w-xl overflow-hidden rounded-[3px] border border-[#3E3E4B] bg-[#141418] shadow-2xl"
            >
              <div className="flex items-center gap-2.5 border-b border-[#292932] px-3.5 py-2.5">
                <Search className="h-4 w-4 shrink-0 text-[#838390]" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Buscar agente, ritual, item, tema ou digitar 2d20+5..."
                  className="h-8 w-full bg-transparent text-sm text-[#F4F4F5] placeholder:text-[#838390] focus:outline-none !border-0 !bg-transparent"
                />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fechar paleta"
                  className="rounded-[3px] p-1 text-[#838390] hover:bg-[#1B1B21] hover:text-[#F4F4F5]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-[58vh] overflow-y-auto p-2 space-y-1">
                {items.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[#838390]">
                    Nenhum comando ou registro encontrado para &ldquo;{query}&rdquo;.
                  </p>
                ) : (
                  items.map((item, idx) => {
                    const prevGroup = idx > 0 ? items[idx - 1].group : null;
                    const showGroup = item.group !== prevGroup;
                    const isActive = idx === activeIndex;
                    return (
                      <React.Fragment key={item.id}>
                        {showGroup && (
                          <div className="px-2.5 pt-2 pb-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#838390]">
                            {item.group}
                          </div>
                        )}
                        <button
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={item.onSelect}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-[3px] px-2.5 py-2 text-left transition-colors",
                            isActive
                              ? "bg-[#1B1B21] text-[#F4F4F5]"
                              : "text-[#B4B4BE] hover:bg-[#1B1B21]/60"
                          )}
                        >
                          <span className="shrink-0">{item.icon}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-semibold">
                              {item.label}
                            </span>
                            {item.subtitle && (
                              <span className="block truncate text-[11px] text-[#838390]">
                                {item.subtitle}
                              </span>
                            )}
                          </span>
                          {isActive && (
                            <kbd className="hidden sm:inline-block rounded-[2px] border border-[#3E3E4B] bg-[#0D0D10] px-1.5 py-0.5 font-mono text-[10px] text-[#9A9AA6]">
                              Enter
                            </kbd>
                          )}
                        </button>
                      </React.Fragment>
                    );
                  })
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#292932] bg-[#0D0D10] px-3.5 py-2 font-mono text-[10px] text-[#838390]">
                <span className="inline-flex items-center gap-1.5">
                  <Command className="h-3 w-3" /> Paleta V.E.R.A.
                </span>
                <div className="flex items-center gap-3">
                  <span>↑↓ navegar</span>
                  <span>Enter abrir</span>
                  <span>Esc fechar</span>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Modal Guia de Atalhos (?) */}
      <Modal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        title="Atalhos de Teclado"
        description="Navegue e opere a mesa mais rápido sem tirar as mãos do teclado."
        maxWidth="max-w-md"
      >
        <div className="space-y-2">
          {[
            { keys: ["Ctrl", "K"], desc: "Abrir Paleta de Comandos global (agentes, busca, dados, temas)" },
            { keys: ["/"], desc: "Focar busca rápida no Compêndio" },
            { keys: ["R"], desc: "Abrir ou fechar o Rolador Rápido de dados" },
            { keys: ["F"], desc: "Ativar / sair do Modo Mesa / Foco (tela limpa)" },
            { keys: ["?"], desc: "Mostrar ou ocultar este guia de atalhos" },
            { keys: ["Esc"], desc: "Fechar qualquer modal ou paleta aberta" },
          ].map((row) => (
            <div
              key={row.desc}
              className="flex items-center justify-between gap-3 rounded-[3px] border border-[#292932] bg-[#0D0D10] px-3 py-2"
            >
              <span className="text-xs text-[#D4D4D8]">{row.desc}</span>
              <div className="flex items-center gap-1 shrink-0">
                {row.keys.map((k) => (
                  <kbd
                    key={k}
                    className="rounded-[2px] border border-[#3E3E4B] bg-[#1B1B21] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#F4F4F5]"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Modal>
    </>
  );
}
