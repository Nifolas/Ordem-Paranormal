"use client";

import React from "react";
import { cn } from "@/lib/utils";

/**
 * Skeleton Loader reutilizável no padrão editorial V.E.R.A.
 * Usa `.vera-skeleton-block` (`bg-white/[0.06]` nos temas escuros/elementais e
 * `bg-zinc-200/80` no Modo Claro), respeitando `prefers-reduced-motion`.
 */
export function SkeletonCard({
  variant = "agent",
  className,
}: {
  variant?: "agent" | "campaign" | "sheet" | "list";
  className?: string;
}) {
  if (variant === "sheet") {
    return (
      <div className={cn("space-y-4 animate-pulse", className)}>
        {/* Header skeleton */}
        <div className="rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-panel)] p-4 sm:p-5">
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 shrink-0 rounded-[3px] vera-skeleton-block" />
            <div className="flex-1 space-y-2">
              <div className="h-5 w-48 max-w-[60%] rounded-[2px] vera-skeleton-block" />
              <div className="h-3 w-72 max-w-[85%] rounded-[2px] vera-skeleton-block" />
            </div>
          </div>
        </div>
        {/* 2-column body skeleton */}
        <div className="grid grid-cols-1 xl:grid-cols-[350px_minmax(0,1fr)] gap-5">
          <div className="space-y-3.5">
            <div className="rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-panel)] p-4">
              <div className="mx-auto aspect-square max-w-[240px] rounded-full vera-skeleton-block" />
            </div>
            <div className="rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-panel)] p-4 space-y-3">
              <div className="h-12 w-full rounded-[3px] vera-skeleton-block" />
              <div className="h-12 w-full rounded-[3px] vera-skeleton-block" />
              <div className="h-12 w-full rounded-[3px] vera-skeleton-block" />
            </div>
          </div>
          <div className="rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-panel)] p-5 space-y-3">
            <div className="flex gap-2">
              <div className="h-8 w-24 rounded-[3px] vera-skeleton-block" />
              <div className="h-8 w-24 rounded-[3px] vera-skeleton-block" />
              <div className="h-8 w-24 rounded-[3px] vera-skeleton-block" />
            </div>
            <div className="h-24 w-full rounded-[3px] vera-skeleton-block" />
            <div className="h-24 w-full rounded-[3px] vera-skeleton-block" />
            <div className="h-24 w-full rounded-[3px] vera-skeleton-block" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === "campaign") {
    return (
      <div
        className={cn(
          "rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-panel)] p-5 space-y-3.5 animate-pulse",
          className
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="h-3 w-28 rounded-[2px] vera-skeleton-block" />
          <div className="h-4 w-16 rounded-[2px] vera-skeleton-block" />
        </div>
        <div className="h-5 w-3/4 rounded-[2px] vera-skeleton-block" />
        <div className="space-y-1.5">
          <div className="h-3 w-full rounded-[2px] vera-skeleton-block" />
          <div className="h-3 w-5/6 rounded-[2px] vera-skeleton-block" />
        </div>
        <div className="flex gap-2 pt-2 border-t border-[var(--border-hairline)]">
          <div className="h-8 flex-1 rounded-[3px] vera-skeleton-block" />
          <div className="h-8 w-8 rounded-[3px] vera-skeleton-block" />
        </div>
      </div>
    );
  }

  if (variant === "list") {
    return (
      <div
        className={cn(
          "rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-panel)] p-4 space-y-2 animate-pulse",
          className
        )}
      >
        <div className="h-4 w-1/2 rounded-[2px] vera-skeleton-block" />
        <div className="h-3 w-4/5 rounded-[2px] vera-skeleton-block" />
      </div>
    );
  }

  // Default: "agent" credential card skeleton
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[3px] border border-[var(--border-hairline)] bg-[var(--bg-panel)] animate-pulse",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-2">
        <div className="h-3 w-24 rounded-[2px] vera-skeleton-block" />
        <div className="h-3 w-20 rounded-[2px] vera-skeleton-block" />
      </div>
      <div className="p-4 flex items-start gap-3.5">
        <div className="h-14 w-14 shrink-0 rounded-[3px] vera-skeleton-block" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-3/4 rounded-[2px] vera-skeleton-block" />
          <div className="h-3 w-1/2 rounded-[2px] vera-skeleton-block" />
          <div className="flex gap-1.5 pt-1">
            <div className="h-4 w-16 rounded-[2px] vera-skeleton-block" />
            <div className="h-4 w-14 rounded-[2px] vera-skeleton-block" />
          </div>
        </div>
      </div>
      <div className="flex items-center gap-2 border-t border-[var(--border-hairline)] px-3.5 py-2">
        <div className="h-8 flex-1 rounded-[3px] vera-skeleton-block" />
        <div className="h-8 w-8 rounded-[3px] vera-skeleton-block" />
        <div className="h-8 w-8 rounded-[3px] vera-skeleton-block" />
      </div>
    </div>
  );
}
