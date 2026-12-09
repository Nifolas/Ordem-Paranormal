export type ToastVariant = "success" | "info" | "warning" | "error";

export interface AppToast {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
  actionLabel?: string;
  onAction?: () => void;
  durationMs: number;
}

export interface PushToastOptions {
  title: string;
  description?: string;
  variant?: ToastVariant;
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
}

type Listener = (toasts: AppToast[]) => void;

let toasts: AppToast[] = [];
const listeners = new Set<Listener>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();

function emit() {
  for (const listener of listeners) {
    listener(toasts);
  }
}

export function dismissAppToast(id: string): void {
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
  const next = toasts.filter((t) => t.id !== id);
  if (next.length !== toasts.length) {
    toasts = next;
    emit();
  }
}

export function pushAppToast(opts: PushToastOptions): string {
  const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const durationMs = opts.durationMs ?? (opts.onAction ? 6000 : 3500);
  const entry: AppToast = {
    id,
    title: opts.title,
    description: opts.description,
    variant: opts.variant ?? "success",
    actionLabel: opts.actionLabel,
    onAction: opts.onAction,
    durationMs,
  };

  toasts = [...toasts.slice(-3), entry];
  emit();

  if (durationMs > 0) {
    const timer = setTimeout(() => {
      dismissAppToast(id);
    }, durationMs);
    timers.set(id, timer);
  }

  return id;
}

export function subscribeAppToasts(listener: Listener): () => void {
  listeners.add(listener);
  listener(toasts);
  return () => {
    listeners.delete(listener);
  };
}
