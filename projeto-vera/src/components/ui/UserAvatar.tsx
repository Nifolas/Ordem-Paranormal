"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type UserAvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

const SIZE_CLASSES: Record<UserAvatarSize, string> = {
  xs: "h-6 w-6",
  sm: "h-7 w-7",
  md: "h-9 w-9",
  lg: "h-14 w-14",
  xl: "h-16 w-16 sm:h-20 sm:w-20",
};

/**
 * Avatar reutilizável do usuário.
 * - Com `src` válido: exibe a imagem em `object-cover` com fallback automático em caso de erro.
 * - Sem foto: exibe uma silhueta padrão limpa (nunca letras/iniciais), respeitando os 7 temas.
 */
export function UserAvatar({
  src,
  alt = "Avatar do usuário",
  size = "sm",
  shape = "circle",
  className,
}: {
  src?: string | null;
  alt?: string;
  size?: UserAvatarSize;
  shape?: "circle" | "rounded";
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const showImage = Boolean(src && src.trim().length > 0 && !imgError);

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--text-muted)] select-none",
        shape === "circle" ? "rounded-full" : "rounded-[3px]",
        SIZE_CLASSES[size],
        className
      )}
    >
      {showImage ? (
        <img
          src={src!}
          alt={alt}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className="h-[68%] w-[68%] opacity-75"
        >
          <circle cx="12" cy="8.25" r="4" />
          <path d="M4.2 19.8c.55-3.45 3.65-5.8 7.8-5.8s7.25 2.35 7.8 5.8a.9.9 0 0 1-.89 1.05H5.09a.9.9 0 0 1-.89-1.05Z" />
        </svg>
      )}
    </span>
  );
}
