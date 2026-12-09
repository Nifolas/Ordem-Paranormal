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
        "bg-[#1B1B21] hover:bg-[#23232B] text-[#ECECEF] border border-[#292932] hover:border-[#3E3E4B]",
      primary:
        "bg-[#ECECEF] hover:bg-white text-[#0D0D10] border border-[#ECECEF] font-semibold",
      secondary:
        "bg-[#1B1B21] hover:bg-[#23232B] text-[#ECECEF] border border-[#292932] hover:border-[#3E3E4B]",
      outline:
        "bg-transparent hover:bg-[#1B1B21] text-[#9A9AA6] hover:text-[#ECECEF] border border-[#292932] hover:border-[#3E3E4B]",
      ghost:
        "bg-transparent hover:bg-[#1B1B21] text-[#9A9AA6] hover:text-[#ECECEF] border border-transparent",
      danger:
        "bg-[#991B1B]/20 hover:bg-[#B91C1C]/30 text-red-300 border border-red-800/60 hover:border-red-600/80",
    };

    const sizes: Record<NonNullable<ButtonProps["size"]>, string> = {
      xs: "h-7 px-2.5 text-xs rounded-[3px] gap-1.5",
      sm: "h-8 px-3 text-xs rounded-[3px] gap-1.5",
      md: "h-9 px-4 text-sm rounded-[3px] gap-2",
      lg: "h-10 px-5 text-sm rounded-[3px] gap-2",
      icon: "h-8 w-8 rounded-[3px] p-0 justify-center",
    };

    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center rounded-[3px] font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#ECECEF]/60 disabled:opacity-40 disabled:pointer-events-none select-none touch-manipulation",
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
        "vera-card-surface rounded-[3px] bg-[#141418] border border-[#292932] text-[#ECECEF]",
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
    default: "bg-[#1B1B21] text-[#ECECEF] border-[#292932]",
    outline: "bg-transparent text-[#9A9AA6] border-[#292932]",
    danger: "bg-[#991B1B]/15 text-red-400 border-red-800/50",
    warning: "bg-amber-500/10 text-amber-300 border-amber-500/30",
    success: "bg-emerald-600/10 text-emerald-400 border-emerald-600/30",
    purple: "bg-purple-600/10 text-purple-300 border-purple-600/30",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 text-[11px] font-mono uppercase tracking-wider",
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
          "h-9 w-full rounded-[3px] bg-[#09090B] border border-[#22222A] px-3 text-sm text-[#F4F4F5] placeholder:text-[#6E6E7E] focus:outline-none focus:border-[#525266] transition-colors",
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
        "h-9 w-full rounded-[3px] bg-[#09090B] border border-[#22222A] px-3 text-sm text-[#F4F4F5] placeholder:text-[#6E6E7E] focus:outline-none focus:border-[#525266] transition-colors",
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
      "w-full rounded-[3px] bg-[#09090B] border border-[#22222A] px-3 py-2.5 text-sm text-[#D4D4D8] leading-relaxed placeholder:text-[#6E6E7E] focus:outline-none focus:border-[#525266] transition-colors resize-y",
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
          "flex h-9 w-full items-center justify-between gap-3 rounded-[3px] border border-[#292932] bg-[#1B1B21] px-3 text-left text-sm text-[#ECECEF] transition-colors hover:border-[#3E3E4B] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ECECEF]/60 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...triggerProps}
      >
        <span className="min-w-0 truncate">{selected?.props.children ?? "Selecione"}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-[#9A9AA6]" strokeWidth={1.5} />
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
            className="fixed z-[110] overflow-y-auto overflow-x-hidden vera-dropdown-scroll rounded-[3px] border border-[#3E3E4B] bg-[#141418] p-1 text-[#ECECEF] shadow-2xl"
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
                    "flex min-h-8 w-full items-center justify-between gap-3 rounded-[2px] px-3 py-1.5 text-left text-sm whitespace-nowrap transition-colors hover:bg-[#1B1B21] disabled:opacity-40",
                    isSelected && "bg-[#22222A] text-[#ECECEF] font-medium"
                  )}
                >
                  <span className="min-w-0 truncate whitespace-nowrap">
                    {option.props.children}
                  </span>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#ECECEF]" strokeWidth={1.5} />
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

let openModalCounter = 0;

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidth = "max-w-2xl",
  heightClass = "max-h-[88vh]",
  noPadding = false,
  fullScreenMobile = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: string;
  heightClass?: string;
  noPadding?: boolean;
  fullScreenMobile?: boolean;
}) {
  React.useEffect(() => {
    if (!open) return;
    openModalCounter += 1;
    document.documentElement.setAttribute("data-modal-open", "true");
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      openModalCounter = Math.max(0, openModalCounter - 1);
      if (openModalCounter === 0) {
        document.documentElement.removeAttribute("data-modal-open");
        document.body.style.overflow = prevOverflow;
      }
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-[100] flex items-center justify-center bg-black/80 overscroll-contain",
        fullScreenMobile ? "p-0 lg:p-4" : "p-2 sm:p-4"
      )}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "vera-modal-enter w-full bg-[#141418] border border-[#292932] shadow-2xl overflow-hidden flex flex-col min-h-0 overscroll-contain",
          fullScreenMobile
            ? "h-[100dvh] max-w-full rounded-none border-0 lg:border lg:rounded-[3px]"
            : "rounded-[3px] max-h-[94dvh]",
          maxWidth,
          heightClass
        )}
      >
        <div className="vera-modal-header flex items-center justify-between gap-3 border-b border-[#292932] bg-[#141418] px-3.5 py-2.5 lg:px-5 lg:py-3.5 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-xs sm:text-sm font-bold uppercase tracking-[0.12em] text-[#ECECEF] truncate">
              {title}
            </h2>
            {description && (
              <p className="vera-modal-desc hidden lg:block text-xs text-[#9A9AA6] mt-0.5">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-[3px] p-1.5 text-[#9A9AA6] hover:text-[#ECECEF] hover:bg-[#1B1B21] transition-colors touch-manipulation"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
        <div
          className={cn(
            "flex-1 min-h-0 overscroll-contain",
            noPadding
              ? "flex flex-col overflow-hidden"
              : "overflow-y-auto p-3.5 sm:p-5 pb-[max(1rem,env(safe-area-inset-bottom))]"
          )}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[3px] border border-dashed border-[#292932] bg-[#141418] p-8 text-center flex flex-col items-center justify-center gap-3",
        className
      )}
    >
      {icon && (
        <div className="flex h-11 w-11 items-center justify-center rounded-[3px] border border-[#292932] bg-[#1B1B21] text-[#9A9AA6]">
          {icon}
        </div>
      )}
      <div className="space-y-1 max-w-md">
        <p className="font-display text-sm font-semibold text-[#F4F4F5]">
          {title}
        </p>
        {description && (
          <p className="text-xs text-[#9A9AA6] leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
