"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/primitives";

type VeraTheme = "graphite" | "paper";

export function ThemeToggle() {
  const [theme, setTheme] = useState<VeraTheme>("graphite");

  useEffect(() => {
    const saved = window.localStorage.getItem("vera-theme");
    if (saved === "paper" || saved === "graphite") {
      document.documentElement.dataset.theme = saved;
      setTheme(saved);
    }
  }, []);

  const toggle = () => {
    const next: VeraTheme = theme === "graphite" ? "paper" : "graphite";
    document.documentElement.dataset.theme = next;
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
      className="text-xs text-zinc-300"
    >
      <Icon className="h-4 w-4 text-amber-300" />
      <span className="hidden lg:inline">{theme === "graphite" ? "Grafite" : "Claro"}</span>
    </Button>
  );
}
