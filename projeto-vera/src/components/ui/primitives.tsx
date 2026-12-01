"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "secondary" | "ghost" | "danger" | "outline";
  size?: "xs" | "sm" | "md" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "default", size = "md", type = "button", ...props },
    ref
  ) => {
    const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
      default:
        "bg-slate-700/60 hover:bg-slate-600/70 text-[#F4F4F5] border border-slate-500/50 hover:border-slate-400/70 shadow-sm",
      primary:
        "bg-indigo-500 hover:bg-indigo-400 text-white border border-indigo-400 font-semibold shadow-md shadow-indigo-950/30",
      secondary:
        "bg-slate-700/55 hover:bg-slate-600/70 text-[#F4F4F5] border border-slate-500/50 hover:border-slate-400/70",
      outline:
        "bg-transparent hover:bg-slate-700/40 text-[#D4D4D8] hover:text-[#F4F4F5] border border-slate-500/45 hover:border-slate-400/70",
      ghost:
        "bg-transparent hover:bg-[#16161C] text-[#8E8E9E] hover:text-[#F4F4F5] border border-transparent",
      danger:
        "bg-red-600/10 hover:bg-red-600/20 text-red-400 border border-red-600/30 hover:border-red-500/50",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      xs: "h-7 px-2.5 text-xs rounded-sm gap-1.5",
      sm: "h-8 px-3 text-xs rounded-sm gap-1.5",
      md: "h-9 px-4 text-sm rounded-sm gap-2",
      lg: "h-10 px-5 text-sm rounded-sm gap-2",
      icon: "h-8 w-8 rounded-sm p-0 justify-center",
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150 hover:-translate-y-px focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/70 disabled:opacity-40 disabled:pointer-events-none select-none",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-xl bg-zinc-950/80 backdrop-blur-sm border border-slate-500/35 text-[#F4F4F5] shadow-lg shadow-black/20",
        className
      )}
      {...props}
    />
  );
}

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "outline" | "danger" | "warning" | "success" | "purple";
}) {
  const styles = {
    default: "bg-slate-500/10 text-[#D4D4D8] border-slate-400/30",
    outline: "bg-transparent text-[#8E8E9E] border-[#22222A]",
    danger: "bg-red-600/10 text-red-400 border-red-600/30",
    warning: "bg-amber-500/10 text-amber-300 border-amber-500/30",
    success: "bg-emerald-600/10 text-emerald-400 border-emerald-600/30",
    purple: "bg-purple-600/10 text-purple-300 border-purple-600/30",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-normal",
        styles[variant],
        className
      )}
      {...props}
    />
  );
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, value, onChange, onFocus, onBlur, onWheel, ...props }, ref) => {
  const isNumber = type === "number";
  const [focused, setFocused] = React.useState(false);
  const [draft, setDraft] = React.useState<string>(
    value === undefined || value === null ? "" : String(value)
  );

  React.useEffect(() => {
    if (!isNumber) return;
    if (!focused) {
      setDraft(value === undefined || value === null ? "" : String(value));
    }
  }, [isNumber, focused, value]);

  if (!isNumber) {
    return (
      <input
        ref={ref}
        type={type}
        value={value}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        onWheel={onWheel}
        className={cn(
          "h-9 w-full rounded-sm bg-[#09090B] border border-[#22222A] px-3 text-sm text-[#F4F4F5] placeholder:text-[#6E6E7E] focus:outline-none focus:border-[#525266] transition-colors",
          className
        )}
        {...props}
      />
    );
  }

  return (
    <input
      ref={ref}
      type="number"
      value={focused ? draft : value ?? ""}
      onFocus={(e) => {
        setFocused(true);
        setDraft(value === undefined || value === null ? "" : String(value));
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        setDraft(value === undefined || value === null ? "" : String(value));
        onBlur?.(e);
      }}
      onWheel={(e) => {
        e.currentTarget.blur();
        onWheel?.(e);
      }}
      onChange={(e) => {
        setDraft(e.target.value);
        onChange?.(e);
      }}
      className={cn(
        "h-9 w-full rounded-sm bg-[#09090B] border border-[#22222A] px-3 text-sm text-[#F4F4F5] placeholder:text-[#6E6E7E] focus:outline-none focus:border-[#525266] transition-colors",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";

export const NumericInput = React.forwardRef<
  HTMLInputElement,
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> & {
    value: number;
    onValueChange: (val: number) => void;
    fallback?: number;
  }
>(({ value, onValueChange, fallback = 0, onFocus, onBlur, onWheel, ...props }, ref) => {
  const [focused, setFocused] = React.useState(false);
  const [draft, setDraft] = React.useState<string>(String(value));

  React.useEffect(() => {
    if (!focused) {
      setDraft(String(value));
    }
  }, [focused, value]);

  return (
    <input
      ref={ref}
      type="number"
      value={focused ? draft : value}
      onFocus={(e) => {
        setFocused(true);
        setDraft(String(value));
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        const parsed = Number(draft);
        const finalVal =
          draft.trim() === "" || Number.isNaN(parsed) ? fallback : parsed;
        if (finalVal !== value) onValueChange(finalVal);
        setDraft(String(finalVal));
        onBlur?.(e);
      }}
      onWheel={(e) => {
        e.currentTarget.blur();
        onWheel?.(e);
      }}
      onChange={(e) => {
        const next = e.target.value;
        setDraft(next);
        if (next.trim() === "" || next === "-") return;
        const parsed = Number(next);
        if (!Number.isNaN(parsed)) {
          onValueChange(parsed);
        }
      }}
      {...props}
    />
  );
});
NumericInput.displayName = "NumericInput";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full rounded-sm bg-[#09090B] border border-[#22222A] px-3 py-2.5 text-sm text-[#D4D4D8] leading-relaxed placeholder:text-[#6E6E7E] focus:outline-none focus:border-[#525266] transition-colors resize-y",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, value, defaultValue, onChange, onClick, disabled, name, id, ...props }, _ref) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({
    top: 0,
    left: 0,
    minWidth: 240,
    maxHeight: 280,
  });

  const options = React.Children.toArray(children)
    .filter(React.isValidElement)
    .map(
      (child) =>
        child as React.ReactElement<{
          value?: string | number;
          children?: React.ReactNode;
          disabled?: boolean;
        }>
    );
  const triggerProps = props as unknown as React.ButtonHTMLAttributes<HTMLButtonElement>;
  const selectedValue = String(value ?? defaultValue ?? "");
  const selected =
    options.find((option) => String(option.props.value ?? "") === selectedValue) ??
    options[0];

  const computePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportMargin = 12;
    const minWidth = Math.max(rect.width, 240);
    const maxAllowedWidth = Math.min(320, window.innerWidth - viewportMargin * 2);
    const measuredWidth = menuRef.current
      ? Math.min(menuRef.current.getBoundingClientRect().width, maxAllowedWidth)
      : Math.min(Math.max(minWidth, 260), maxAllowedWidth);

    let left = rect.left;
    if (left + measuredWidth > window.innerWidth - viewportMargin) {
      left = Math.max(viewportMargin, rect.right - measuredWidth);
    }
    left = Math.max(
      viewportMargin,
      Math.min(left, window.innerWidth - measuredWidth - viewportMargin)
    );

    const spaceBelow = window.innerHeight - rect.bottom - viewportMargin - 6;
    const spaceAbove = rect.top - viewportMargin - 6;
    const openUpward = spaceBelow < 180 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(
      120,
      Math.min(280, openUpward ? spaceAbove : spaceBelow)
    );
    const measuredHeight = menuRef.current
      ? Math.min(menuRef.current.scrollHeight + 12, maxHeight)
      : maxHeight;
    const top = openUpward
      ? Math.max(viewportMargin, rect.top - measuredHeight - 6)
      : Math.min(
          window.innerHeight - viewportMargin - measuredHeight,
          rect.bottom + 6
        );

    setPosition({ top, left, minWidth, maxHeight });
  }, []);

  const toggleMenu = () => {
    if (!triggerRef.current || disabled) return;
    if (!open) {
      computePosition();
    }
    setOpen((current) => !current);
  };

  useLayoutEffect(() => {
    if (!open) return;
    computePosition();
  }, [open, computePosition]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!triggerRef.current?.contains(target) && !menuRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onScrollOrResize = () => computePosition();
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("scroll", onScrollOrResize, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("scroll", onScrollOrResize, true);
    };
  }, [open, computePosition]);

  const choose = (
    option: React.ReactElement<{
      value?: string | number;
      children?: React.ReactNode;
    }>
  ) => {
    const nextValue = String(option.props.value ?? "");
    onChange?.({
      target: { value: nextValue, name: name ?? "" },
    } as React.ChangeEvent<HTMLSelectElement>);
    setOpen(false);
  };

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={disabled}
        onClick={(event) => {
          toggleMenu();
          onClick?.(event as unknown as React.MouseEvent<HTMLSelectElement>);
        }}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-3 rounded-lg border border-slate-600/60 bg-[#1B202E] px-3 text-left text-sm text-[#F4F4F5] shadow-sm transition-colors hover:border-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...triggerProps}
      >
        <span className="min-w-0 truncate">{selected?.props.children ?? "Selecione"}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
      </button>
      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            style={{
              top: position.top,
              left: position.left,
              minWidth: position.minWidth,
              width: "max-content",
              maxWidth: "min(320px, calc(100vw - 24px))",
              maxHeight: position.maxHeight,
            }}
            className="fixed z-[110] overflow-y-auto overflow-x-hidden vera-dropdown-scroll rounded-xl border border-slate-600/70 bg-[#1B202E] p-1.5 text-[#F4F4F5] shadow-2xl"
          >
            {options.map((option, index) => {
              const optionValue = String(option.props.value ?? "");
              const isSelected = optionValue === selectedValue;
              return (
                <button
                  key={`${optionValue}-${index}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={option.props.disabled}
                  onClick={() => choose(option)}
                  className={cn(
                    "flex min-h-9 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm whitespace-nowrap transition-colors hover:bg-white/10 disabled:opacity-40",
                    isSelected && "bg-indigo-500/15 text-indigo-100"
                  )}
                >
                  <span className="min-w-0 truncate whitespace-nowrap">
                    {option.props.children}
                  </span>
                  {isSelected && (
                    <Check className="h-4 w-4 shrink-0 text-indigo-300" />
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
});
Select.displayName = "Select";

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = "max-w-2xl",
  heightClass = "max-h-[88vh]",
  noPadding = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: string;
  heightClass?: string;
  noPadding?: boolean;
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={cn(
          "w-full rounded-2xl bg-[#141824] border border-slate-700/60 shadow-2xl overflow-hidden flex flex-col animate-slide-up-fade",
          maxWidth,
          heightClass
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-700/60 bg-[#141824] px-5 py-4 shrink-0">
          <div>
            <h2 className="font-display text-base font-semibold tracking-tight text-[#F4F4F5]">
              {title}
            </h2>
            {description && (
              <p className="text-xs text-[#8E8E9E] mt-0.5">{description}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm p-1 text-[#8E8E9E] hover:text-[#F4F4F5] hover:bg-[#16161C]"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className={cn("flex-1 min-h-0 overflow-y-auto", !noPadding && "p-5")}>
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}
