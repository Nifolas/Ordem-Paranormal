"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/primitives";

type VeraTheme = "graphite" | "paper";

function applyThemeToDocument(next: VeraTheme) {
  const root = document.documentElement;
  root.dataset.theme = next;
  root.classList.toggle("dark", next === "graphite");
  root.classList.toggle("light", next === "paper");
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<VeraTheme>("graphite");

  useEffect(() => {
    const saved = window.localStorage.getItem("vera-theme");
    const initial: VeraTheme = saved === "paper" ? "paper" : "graphite";
    applyThemeToDocument(initial);
    setTheme(initial);
  }, []);

  const toggle = () => {
    const next: VeraTheme = theme === "graphite" ? "paper" : "graphite";
    applyThemeToDocument(next);
    window.localStorage.setItem("vera-theme", next);
    setTheme(next);
  };

  const nextLabel = theme === "graphite" ? "Modo claro" : "Modo grafite";
  const Icon = theme === "graphite" ? Sun : Moon;

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggle}
      title={`Alternar para ${nextLabel}`}
      aria-label={`Alternar para ${nextLabel}`}
      aria-pressed={theme === "paper"}
      className="text-xs text-[#9A9AA6] hover:text-[#ECECEF]"
    >
      <Icon
        className="h-4 w-4 text-amber-600 dark:text-amber-300"
        strokeWidth={1.5}
      />
      <span className="hidden lg:inline">
        {theme === "graphite" ? "Grafite" : "Claro"}
      </span>
    </Button>
  );
}
