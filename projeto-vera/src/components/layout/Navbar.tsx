"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  ChevronDown,
  Cloud,
  HardDrive,
  HelpCircle,
  LogOut,
  Map,
  Menu,
  Search,
  Sparkles,
  User,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandLogo } from "@/components/BrandLogo";
import { BeginnerGuideModal } from "@/components/guide/BeginnerGuideModal";
import { Button } from "@/components/ui/primitives";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { openCommandPalette } from "@/components/layout/CommandPalette";
import { SigilText } from "@/components/ui/SigilText";
import { useAuth } from "@/components/providers/AuthProvider";

const NAV_ITEMS = [
  {
    href: "/agentes",
    label: "Agentes",
    icon: Users,
    matches: ["/agentes", "/agente/"],
  },
  {
    href: "/campanhas",
    label: "Campanhas",
    icon: Map,
    matches: ["/campanhas", "/documentos"],
  },
  {
    href: "/compendio",
    label: "Compêndio",
    icon: BookOpen,
    matches: ["/compendio", "/ameacas"],
  },
  {
    href: "/homebrew",
    label: "Homebrew",
    icon: Sparkles,
    matches: ["/homebrew"],
  },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    username,
    avatarUrl,
    loading,
    syncStatus,
    lastSyncedAt,
    signOut,
  } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [syncTooltipOpen, setSyncTooltipOpen] = useState(false);
  const [syncTooltipPos, setSyncTooltipPos] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [menuPos, setMenuPos] = useState<{
    top: number;
    right: number;
    isMobile: boolean;
  } | null>(null);
  const accountBtnRef = useRef<HTMLButtonElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const syncDotRef = useRef<HTMLButtonElement>(null);

  const isNavItemActive = (matches: readonly string[]) =>
    matches.some(
      (prefix) => pathname === prefix || pathname.startsWith(prefix)
    );

  const isLoginActive = pathname === "/login" || pathname === "/conta";

  // Fecha o menu mobile automaticamente ao navegar para qualquer rota
  useEffect(() => {
    setMobileOpen(false);
    setAccountMenuOpen(false);
    setSyncTooltipOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!syncTooltipOpen) return;
    const updateDotPos = () => {
      const rect = syncDotRef.current?.getBoundingClientRect();
      if (!rect) return;
      const vw = window.innerWidth;
      const halfPad = Math.min(132, Math.floor(vw / 2) - 12);
      const clampedLeft = Math.min(
        Math.max(halfPad, rect.left + rect.width / 2),
        vw - halfPad
      );
      setSyncTooltipPos({
        top: rect.bottom + 8,
        left: clampedLeft,
      });
    };
    updateDotPos();
    const handleClickOutside = (e: MouseEvent) => {
      if (!syncDotRef.current?.contains(e.target as Node)) {
        setSyncTooltipOpen(false);
      }
    };
    window.addEventListener("resize", updateDotPos);
    window.addEventListener("scroll", updateDotPos, true);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("resize", updateDotPos);
      window.removeEventListener("scroll", updateDotPos, true);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [syncTooltipOpen]);

  useEffect(() => {
    if (!accountMenuOpen) return;

    const updatePosition = () => {
      const rect = accountBtnRef.current?.getBoundingClientRect();
      if (!rect) return;
      const vw = window.innerWidth;
      const isMobile = vw < 640;
      const menuWidth = 240;
      const rawRight = Math.max(12, vw - rect.right);
      const safeRight = Math.min(rawRight, Math.max(12, vw - menuWidth - 12));
      setMenuPos({
        top: rect.bottom + 6,
        right: safeRight,
        isMobile,
      });
    };

    updatePosition();

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        accountMenuRef.current?.contains(target) ||
        accountBtnRef.current?.contains(target)
      ) {
        return;
      }
      setAccountMenuOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountMenuOpen(false);
    };

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [accountMenuOpen]);

  const handleSignOut = async () => {
    setAccountMenuOpen(false);
    setMobileOpen(false);
    await signOut();
    router.push("/");
  };

  const formattedLastSync = lastSyncedAt
    ? lastSyncedAt.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const syncTooltipLabel =
    syncStatus === "syncing"
      ? "Sincronizando alterações..."
      : syncStatus === "error"
      ? "Erro ao sincronizar · tentando novamente"
      : syncStatus === "local"
      ? "Salvo apenas neste navegador"
      : formattedLastSync
      ? `Salvo na nuvem · ${formattedLastSync}`
      : "Salvo na nuvem";

  return (
    <>
      <header className="vera-navbar-rim sticky top-0 z-40 border-b border-[#292932] bg-[#0D0D10]/85 backdrop-blur-xl transition-all duration-200">
        <div className="mx-auto flex h-14 max-w-[1680px] items-center justify-between gap-2 px-3 sm:px-6">
          <div className="flex items-center gap-4 md:gap-8 h-full min-w-0">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 sm:gap-2.5 group focus:outline-none min-w-0"
            >
              <BrandLogo className="w-7 h-7 shrink-0 transition-opacity group-hover:opacity-90" />
              <div className="leading-none min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-sm font-bold tracking-[0.2em] sm:tracking-[0.22em] text-[#ECECEF]">
                    <SigilText text="V.E.R.A." />
                  </span>
                  <span className="hidden xs:inline-block sm:inline-block vera-accent-tag rounded-[2px] border border-[#292932] bg-[#141418] px-1 py-0.5 font-mono text-[9px] leading-none font-medium tracking-wider text-[#9A9AA6]">
                    v1.2
                  </span>
                </div>
                <span className="hidden sm:block font-mono text-[9px] uppercase tracking-[0.14em] text-[#6E6E7A] mt-0.5">
                  Registros Anômalos
                </span>
              </div>
            </Link>

            <nav className="hidden md:flex items-center h-full gap-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isNavItemActive(item.matches);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-active={active ? "true" : undefined}
                    className={cn(
                      "relative flex h-full items-center gap-2 px-3.5 text-xs font-medium tracking-wide transition-colors",
                      active
                        ? "text-[#ECECEF]"
                        : "text-[#9A9AA6] hover:text-[#ECECEF]"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 transition-colors",
                        active ? "text-[#ECECEF]" : "text-[#9A9AA6]"
                      )}
                      strokeWidth={1.5}
                    />
                    <span>{item.label}</span>
                    {active && (
                      <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-[#ECECEF]" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={openCommandPalette}
              title="Paleta de Comandos (Ctrl+K)"
              aria-label="Abrir Paleta de Comandos"
              className="hidden lg:inline-flex h-8 items-center gap-2 rounded-[3px] border border-[#292932] bg-[#141418] px-2.5 text-xs text-[#9A9AA6] hover:border-[#3E3E4B] hover:text-[#ECECEF] transition-colors"
            >
              <Search className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Buscar...</span>
              <kbd className="rounded-[2px] border border-[#292932] bg-[#0D0D10] px-1 py-0.5 font-mono text-[10px] leading-none text-[#838390]">
                Ctrl K
              </kbd>
            </button>

            <ThemeToggle />

            {/* Botão Discreto de Ajuda / Guia do Iniciante */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setGuideOpen(true)}
              className="px-2 sm:px-3 text-xs text-[#9A9AA6] hover:text-[#ECECEF]"
              title="Abrir Guia do Iniciante & Glossário de Ordem Paranormal"
              aria-label="Ajuda"
            >
              <HelpCircle className="h-4 w-4" strokeWidth={1.5} />
              <span className="hidden sm:inline">Ajuda</span>
            </Button>

            {/* Indicador minimalista de sincronização (apenas bolinha + tooltip via Portal) */}
            {!loading && user && (
              <button
                ref={syncDotRef}
                type="button"
                aria-label={syncTooltipLabel}
                onMouseEnter={() => setSyncTooltipOpen(true)}
                onMouseLeave={() => setSyncTooltipOpen(false)}
                onFocus={() => setSyncTooltipOpen(true)}
                onBlur={() => setSyncTooltipOpen(false)}
                onClick={() => setSyncTooltipOpen((prev) => !prev)}
                className="inline-flex h-7 w-7 items-center justify-center rounded-[3px] hover:bg-white/5 focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--focus-ring)] transition-colors"
              >
                <span
                  className={cn(
                    "h-2.5 w-2.5 rounded-full transition-colors",
                    syncStatus === "syncing"
                      ? "bg-[#F59E0B] animate-pulse"
                      : syncStatus === "error"
                      ? "bg-[#EF4444]"
                      : syncStatus === "local"
                      ? "bg-[#71717A]"
                      : "bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.55)]"
                  )}
                />
              </button>
            )}

            {/* Aba / Menu de Login ou Conta (com UserAvatar sem iniciais) */}
            {!loading && user ? (
              <button
                ref={accountBtnRef}
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                className={cn(
                  "inline-flex h-8 items-center gap-2 rounded-[3px] border px-2 text-xs font-medium transition-colors",
                  accountMenuOpen || isLoginActive
                    ? "border-[#ECECEF] bg-[#1B1B21] text-[#ECECEF]"
                    : "border-[#292932] bg-[#141418] text-[#ECECEF] hover:border-[#3E3E4B]"
                )}
              >
                <UserAvatar
                  src={avatarUrl}
                  alt={username}
                  size="xs"
                  shape="circle"
                />
                <span className="hidden sm:inline max-w-[120px] truncate">
                  {username}
                </span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 text-[#9A9AA6] transition-transform",
                    accountMenuOpen && "rotate-180"
                  )}
                  strokeWidth={1.5}
                />
              </button>
            ) : (
              <Link
                href="/login"
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-[3px] border px-3 text-xs font-medium transition-colors",
                  isLoginActive
                    ? "border-[#ECECEF] bg-[#1B1B21] text-[#ECECEF]"
                    : "border-[#292932] bg-[#141418] text-[#ECECEF] hover:border-[#3E3E4B] hover:bg-[#1B1B21]"
                )}
              >
                <User className="h-3.5 w-3.5 text-[#9A9AA6]" strokeWidth={1.5} />
                <span>Login</span>
              </Link>
            )}

            <button
              type="button"
              className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded-[3px] border border-[#292932] bg-[#141418] text-[#9A9AA6] hover:text-[#ECECEF]"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Menu"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" strokeWidth={1.5} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <>
            <div
              className="md:hidden fixed inset-0 top-14 z-30 bg-black/55"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <div className="md:hidden absolute inset-x-0 top-full z-40 border-b border-[#292932] bg-[#141418] px-4 py-2.5 space-y-1 shadow-2xl">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isNavItemActive(item.matches);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-[3px] px-3 py-2.5 text-xs font-medium",
                      active
                        ? "bg-[#1B1B21] text-[#ECECEF] border border-[#292932]"
                        : "text-[#9A9AA6] hover:bg-[#1B1B21] hover:text-[#ECECEF]"
                    )}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.5} />
                    {item.label}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openCommandPalette();
                }}
                className="flex w-full items-center gap-2.5 rounded-[3px] px-3 py-2.5 text-xs font-medium text-[#9A9AA6] hover:bg-[#1B1B21] hover:text-[#ECECEF]"
              >
                <Search className="h-4 w-4" strokeWidth={1.5} />
                <span>Busca Rápida & Comandos</span>
              </button>
              <Link
                href={user ? "/conta" : "/login"}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-[3px] px-3 py-2.5 text-xs font-medium",
                  isLoginActive
                    ? "bg-[#1B1B21] text-[#ECECEF] border border-[#292932]"
                    : "text-[#9A9AA6] hover:bg-[#1B1B21] hover:text-[#ECECEF]"
                )}
              >
                {user ? (
                  <UserAvatar
                    src={avatarUrl}
                    alt={username}
                    size="xs"
                    shape="circle"
                  />
                ) : (
                  <User className="h-4 w-4" strokeWidth={1.5} />
                )}
                {user ? `Minha Conta (${username})` : "Login"}
              </Link>
            </div>
          </>
        )}
      </header>

      {/* Tooltip customizado da bolinha de sincronização via Portal (z-[100]) */}
      {syncTooltipOpen &&
        user &&
        syncTooltipPos &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="tooltip"
            style={{
              position: "fixed",
              top: `${syncTooltipPos.top}px`,
              left: `${syncTooltipPos.left}px`,
              transform: "translateX(-50%)",
              backgroundColor: "var(--bg-panel)",
              borderColor: "var(--border-hairline)",
              color: "var(--text-primary)",
            }}
            className="pointer-events-none z-[100] max-w-[calc(100vw-24px)] truncate rounded-[3px] border px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap shadow-xl animate-in fade-in duration-150"
          >
            <span
              aria-hidden="true"
              style={{
                backgroundColor: "var(--bg-panel)",
                borderColor: "var(--border-hairline)",
              }}
              className="absolute -top-[5px] left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-l border-t"
            />
            <span className="relative z-10">{syncTooltipLabel}</span>
          </div>,
          document.body
        )}

      {/* Menu Dropdown da Conta via Portal (z-[90]/z-[100]) */}
      {accountMenuOpen &&
        user &&
        menuPos &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            {menuPos.isMobile && (
              <div
                aria-hidden="true"
                onClick={() => setAccountMenuOpen(false)}
                className="fixed inset-0 z-[85] bg-black/45"
              />
            )}
            <div
              ref={accountMenuRef}
              role="menu"
              style={
                menuPos.isMobile
                  ? undefined
                  : {
                      position: "fixed",
                      top: `${menuPos.top}px`,
                      right: `${menuPos.right}px`,
                    }
              }
              className={cn(
                "rounded-[3px] border border-[#292932] bg-[#141418] p-1.5 shadow-2xl shadow-black/60",
                menuPos.isMobile
                  ? "fixed inset-x-3 top-[60px] z-[90] w-auto max-w-[calc(100vw-24px)] max-h-[calc(100dvh-76px)] overflow-y-auto overscroll-contain"
                  : "z-[100] w-60 max-h-[calc(100dvh-76px)] overflow-y-auto"
              )}
            >
            <div className="flex items-center gap-2.5 border-b border-[#292932] px-2.5 py-2">
              <UserAvatar
                src={avatarUrl}
                alt={username}
                size="md"
                shape="circle"
              />
              <div className="min-w-0 space-y-0.5">
                <p className="truncate text-xs font-semibold text-[#ECECEF]">
                  {username}
                </p>
                <p className="truncate font-mono text-[10px] text-[#6E6E7A]">
                  {user.email}
                </p>
                <div className="flex items-center gap-1.5 pt-0.5 font-mono text-[10px] uppercase tracking-wider text-[#9A9AA6]">
                  {syncStatus === "local" ? (
                    <>
                      <HardDrive className="h-3 w-3 text-[#9A9AA6]" strokeWidth={1.5} />
                      <span>Sessão local</span>
                    </>
                  ) : (
                    <>
                      <Cloud
                        className={cn(
                          "h-3 w-3",
                          syncStatus === "syncing"
                            ? "text-amber-300"
                            : "text-emerald-400"
                        )}
                        strokeWidth={1.5}
                      />
                      <span>
                        {syncStatus === "syncing"
                          ? "Sincronizando..."
                          : "Conectado na nuvem"}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="py-1 space-y-0.5">
              <Link
                href="/conta"
                role="menuitem"
                onClick={() => setAccountMenuOpen(false)}
                className="flex w-full items-center gap-2 rounded-[2px] px-2.5 py-1.5 text-xs text-[#ECECEF] hover:bg-[#1B1B21] transition-colors"
              >
                <User className="h-3.5 w-3.5 text-[#9A9AA6]" strokeWidth={1.5} />
                <span>Minha Conta</span>
              </Link>
              <button
                type="button"
                role="menuitem"
                onClick={() => void handleSignOut()}
                className="flex w-full items-center gap-2 rounded-[2px] px-2.5 py-1.5 text-xs text-red-400 hover:bg-[#1B1B21] transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>Sair</span>
              </button>
            </div>
          </div>
          </>,
          document.body
        )}

      <BeginnerGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
      />
    </>
  );
}
