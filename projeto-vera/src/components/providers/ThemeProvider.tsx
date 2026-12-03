"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ParanormalElement } from "@/types/ordem";

export type VeraThemeId =
  | "ordem"
  | "claro"
  | "sangue"
  | "morte"
  | "conhecimento"
  | "energia"
  | "medo";

export interface VeraThemeMeta {
  id: VeraThemeId;
  label: string;
  shortLabel: string;
  subtitle: string;
  swatch: string;
  element?: Exclude<ParanormalElement, "Variável">;
}

export const VERA_THEMES: VeraThemeMeta[] = [
  {
    id: "ordem",
    label: "Ordo Realitas",
    shortLabel: "Ordem",
    subtitle: "Grafite padrão",
    swatch: "#ECECEF",
  },
  {
    id: "sangue",
    label: "Sangue",
    shortLabel: "Sangue",
    subtitle: "Pulso visceral",
    swatch: "#DC2626",
    element: "Sangue",
  },
  {
    id: "morte",
    label: "Morte",
    shortLabel: "Morte",
    subtitle: "Lodo & espirais",
    swatch: "#E4E4E7",
    element: "Morte",
  },
  {
    id: "conhecimento",
    label: "Conhecimento",
    shortLabel: "Conhecimento",
    subtitle: "Sigilos dourados",
    swatch: "#D4A017",
    element: "Conhecimento",
  },
  {
    id: "energia",
    label: "Energia",
    shortLabel: "Energia",
    subtitle: "Plasma & caos",
    swatch: "#A855F7",
    element: "Energia",
  },
  {
    id: "medo",
    label: "Medo",
    shortLabel: "Medo",
    subtitle: "Névoa gélida",
    swatch: "#67E8F9",
    element: "Medo",
  },
  {
    id: "claro",
    label: "Claro",
    shortLabel: "Claro",
    subtitle: "Dossiê papel",
    swatch: "#18181B",
  },
];

export const VALID_THEME_IDS: ReadonlySet<string> = new Set(
  VERA_THEMES.map((t) => t.id)
);

const STORAGE_THEME_KEY = "vera_theme";
const LEGACY_THEME_KEY = "vera-theme";
const STORAGE_ANIM_KEY = "vera_bg_animations";

function normalizeStoredTheme(raw: string | null): VeraThemeId {
  if (!raw) return "ordem";
  if (raw === "paper") return "claro";
  if (raw === "graphite") return "ordem";
  return VALID_THEME_IDS.has(raw) ? (raw as VeraThemeId) : "ordem";
}

function applyThemeToDom(theme: VeraThemeId, bgAnimations: boolean) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.bgAnimations = bgAnimations ? "on" : "off";
  const isLight = theme === "claro";
  root.classList.toggle("dark", !isLight);
  root.classList.toggle("light", isLight);
}

interface ThemeContextValue {
  theme: VeraThemeId;
  setTheme: (next: VeraThemeId) => void;
  bgAnimations: boolean;
  setBgAnimations: (enabled: boolean) => void;
  toggleBgAnimations: () => void;
  currentMeta: VeraThemeMeta;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<VeraThemeId>("ordem");
  const [bgAnimations, setBgAnimationsState] = useState<boolean>(true);

  useEffect(() => {
    try {
      const saved =
        window.localStorage.getItem(STORAGE_THEME_KEY) ??
        window.localStorage.getItem(LEGACY_THEME_KEY);
      const initialTheme = normalizeStoredTheme(saved);
      const savedAnim = window.localStorage.getItem(STORAGE_ANIM_KEY);
      const initialAnim = savedAnim !== "false";

      setThemeState(initialTheme);
      setBgAnimationsState(initialAnim);
      applyThemeToDom(initialTheme, initialAnim);
    } catch {
      applyThemeToDom("ordem", true);
    }
  }, []);

  const setTheme = useCallback(
    (next: VeraThemeId) => {
      setThemeState(next);
      applyThemeToDom(next, bgAnimations);
      try {
        window.localStorage.setItem(STORAGE_THEME_KEY, next);
      } catch {
        // Ignora falha de storage em modo privado
      }
    },
    [bgAnimations]
  );

  const setBgAnimations = useCallback(
    (enabled: boolean) => {
      setBgAnimationsState(enabled);
      applyThemeToDom(theme, enabled);
      try {
        window.localStorage.setItem(STORAGE_ANIM_KEY, String(enabled));
      } catch {
        // Ignora falha de storage
      }
    },
    [theme]
  );

  const toggleBgAnimations = useCallback(() => {
    setBgAnimations(!bgAnimations);
  }, [bgAnimations, setBgAnimations]);

  const currentMeta = useMemo(
    () => VERA_THEMES.find((t) => t.id === theme) ?? VERA_THEMES[0],
    [theme]
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      setTheme,
      bgAnimations,
      setBgAnimations,
      toggleBgAnimations,
      currentMeta,
    }),
    [
      theme,
      setTheme,
      bgAnimations,
      setBgAnimations,
      toggleBgAnimations,
      currentMeta,
    ]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme deve ser usado dentro de <ThemeProvider>.");
  }
  return ctx;
}
