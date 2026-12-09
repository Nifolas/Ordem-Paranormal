"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CloudOff,
  Info,
  RotateCcw,
  X,
} from "lucide-react";
import {
  dismissAppToast,
  pushAppToast,
  subscribeAppToasts,
  type AppToast,
  type ToastVariant,
} from "@/lib/toast";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn } from "@/lib/utils";

const VARIANT_STYLES: Record<
  ToastVariant,
  { border: string; iconCls: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  success: {
    border: "border-l-emerald-400 border-emerald-500/30",
    iconCls: "text-emerald-400",
    Icon: CheckCircle2,
  },
  info: {
    border: "border-l-sky-400 border-sky-500/30",
    iconCls: "text-sky-400",
    Icon: Info,
  },
  warning: {
    border: "border-l-amber-400 border-amber-500/35",
    iconCls: "text-amber-400",
    Icon: AlertTriangle,
  },
  error: {
    border: "border-l-red-500 border-red-500/40",
    iconCls: "text-red-400",
    Icon: CloudOff,
  },
};

export function ToastViewport() {
  const [items, setItems] = useState<AppToast[]>([]);
  const { syncStatus, user } = useAuth();
  const prevSyncStatusRef = useRef(syncStatus);

  useEffect(() => subscribeAppToasts(setItems), []);

  // Notifica discretamente quando a nuvem entra em erro de sincronização
  useEffect(() => {
    if (
      user &&
      syncStatus === "error" &&
      prevSyncStatusRef.current !== "error"
    ) {
      pushAppToast({
        variant: "error",
        title: "Sem conexão com a nuvem",
        description:
          "Suas alterações seguem salvas neste navegador e serão reenviadas quando a conexão voltar.",
        durationMs: 6500,
      });
    }
    prevSyncStatusRef.current = syncStatus;
  }, [syncStatus, user]);

  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="vera-no-print fixed bottom-4 left-4 z-[120] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 pointer-events-none"
    >
      {items.map((toast) => {
        const st = VARIANT_STYLES[toast.variant];
        const Icon = st.Icon;
        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              "vera-toast-enter pointer-events-auto flex items-start gap-2.5 rounded-[3px] border border-l-[3px] bg-[#141418] px-3.5 py-2.5 shadow-2xl",
              st.border
            )}
          >
            <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", st.iconCls)} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#F4F4F5] leading-snug">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#9A9AA6] leading-relaxed">
                  {toast.description}
                </p>
              )}
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    dismissAppToast(toast.id);
                  }}
                  className="mt-1.5 inline-flex items-center gap-1 rounded-[3px] border border-[#3E3E4B] bg-[#1B1B21] px-2 py-1 font-mono text-[11px] font-semibold text-[#F4F4F5] hover:bg-[#23232B] transition-colors touch-manipulation"
                >
                  <RotateCcw className="h-3 w-3" />
                  {toast.actionLabel}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissAppToast(toast.id)}
              aria-label="Fechar notificação"
              className="shrink-0 rounded-[3px] p-1 text-[#838390] hover:bg-[#1B1B21] hover:text-[#F4F4F5] transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
