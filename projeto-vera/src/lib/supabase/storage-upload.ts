"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export const VERA_ASSETS_BUCKET = "vera-assets";
export const USER_AVATARS_BUCKET = "avatars";
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_AVATAR_INPUT_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_AVATAR_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Falha ao ler imagem comprimida."));
    reader.onerror = () => reject(new Error("Erro ao converter imagem."));
    reader.readAsDataURL(blob);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Não foi possível carregar a imagem."));
    img.src = src;
  });
}

function canvasToWebPBlob(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Falha ao comprimir imagem em WebP."));
      },
      "image/webp",
      quality
    );
  });
}

/**
 * Redimensiona proporcionalmente no navegador via <canvas> (máx. 512x512)
 * e comprime para image/webp (~0.8), respeitando o limite de 2 MB do bucket.
 */
export async function compressImageToWebP(
  file: Blob,
  maxDim = 512,
  initialQuality = 0.8
): Promise<Blob> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
    const width = Math.max(1, Math.round((img.width || maxDim) * scale));
    const height = Math.max(1, Math.round((img.height || maxDim) * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D indisponível.");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, width, height);

    let blob = await canvasToWebPBlob(canvas, initialQuality);
    if (blob.size > MAX_UPLOAD_BYTES) {
      blob = await canvasToWebPBlob(canvas, 0.62);
    }
    if (blob.size > MAX_UPLOAD_BYTES) {
      throw new Error("A imagem excede o limite de 2 MB mesmo após compressão.");
    }
    return blob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function buildAssetStoragePath(
  userId: string,
  folder: string,
  assetId: string
): string {
  const safeFolder = folder.replace(/[^a-z0-9_-]/gi, "");
  const safeId = assetId.replace(/[^a-z0-9_-]/gi, "_");
  return `${userId}/${safeFolder}/${safeId}.webp`;
}

/**
 * Envia uma imagem comprimida para o bucket `vera-assets` em `${userId}/${folder}/${assetId}.webp`
 * quando o usuário está autenticado; para visitantes (sem login), retorna Data URL WebP local.
 */
export async function uploadOptimizedImage({
  file,
  userId,
  folder,
  assetId,
  maxDim = 512,
}: {
  file: File | Blob;
  userId: string | null;
  folder: "avatars" | "allies" | "handouts" | "campaigns";
  assetId: string;
  maxDim?: number;
}): Promise<{ url: string; uploadedToCloud: boolean }> {
  const compressed = await compressImageToWebP(file, maxDim, 0.8);

  if (userId) {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      const storagePath = buildAssetStoragePath(userId, folder, assetId);
      const { error } = await supabase.storage
        .from(VERA_ASSETS_BUCKET)
        .upload(storagePath, compressed, {
          contentType: "image/webp",
          upsert: true,
          cacheControl: "3600",
        });

      if (!error) {
        const { data } = supabase.storage
          .from(VERA_ASSETS_BUCKET)
          .getPublicUrl(storagePath);
        if (data?.publicUrl) {
          return {
            url: `${data.publicUrl}?v=${Date.now()}`,
            uploadedToCloud: true,
          };
        }
      }
    }
  }

  // Visitante (ou fallback offline): WebP comprimido no localStorage
  const dataUrl = await blobToDataUrl(compressed);
  return { url: dataUrl, uploadedToCloud: false };
}

/**
 * Converte uma string Base64 (ex.: importada do modo visitante) para o bucket `vera-assets`
 * antes de salvar no banco, garantindo zero Base64 no jsonb.
 */
export async function promoteDataUrlToBucket(
  supabase: SupabaseClient,
  userId: string,
  dataUrl: string,
  folder: "avatars" | "allies" | "handouts" | "campaigns",
  assetId: string
): Promise<string | null> {
  if (!dataUrl.startsWith("data:image/")) return dataUrl;
  try {
    const res = await fetch(dataUrl);
    const rawBlob = await res.blob();
    const compressed = await compressImageToWebP(rawBlob, 512, 0.8);
    const storagePath = buildAssetStoragePath(userId, folder, assetId);
    const { error } = await supabase.storage
      .from(VERA_ASSETS_BUCKET)
      .upload(storagePath, compressed, {
        contentType: "image/webp",
        upsert: true,
        cacheControl: "3600",
      });
    if (error) return null;
    const { data } = supabase.storage
      .from(VERA_ASSETS_BUCKET)
      .getPublicUrl(storagePath);
    return data?.publicUrl ? `${data.publicUrl}?v=${Date.now()}` : null;
  } catch {
    return null;
  }
}

export async function deleteUserBucketAsset(
  supabase: SupabaseClient,
  userId: string,
  folder: "avatars" | "allies" | "handouts" | "campaigns",
  assetId: string
): Promise<void> {
  try {
    const storagePath = buildAssetStoragePath(userId, folder, assetId);
    await supabase.storage.from(VERA_ASSETS_BUCKET).remove([storagePath]);
  } catch {
    // Remoção de arquivo é best-effort
  }
}

function canvasToOptimizedBlob(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<{ blob: Blob; contentType: string }> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (webpBlob) => {
        if (webpBlob && webpBlob.type === "image/webp") {
          resolve({ blob: webpBlob, contentType: "image/webp" });
          return;
        }
        canvas.toBlob(
          (jpegBlob) => {
            if (jpegBlob) {
              resolve({ blob: jpegBlob, contentType: "image/jpeg" });
            } else {
              reject(new Error("Falha ao comprimir a imagem."));
            }
          },
          "image/jpeg",
          quality
        );
      },
      "image/webp",
      quality
    );
  });
}

/**
 * Recorta a imagem em quadrado central (1:1) e redimensiona via <canvas> para `size x size`
 * em WebP/JPEG com qualidade controlada.
 */
export async function compressSquareAvatar(
  file: Blob,
  size = 256,
  quality = 0.82
): Promise<{ blob: Blob; contentType: string }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const srcW = img.naturalWidth || img.width || size;
    const srcH = img.naturalHeight || img.height || size;
    const cropSize = Math.min(srcW, srcH);
    const sx = Math.max(0, Math.floor((srcW - cropSize) / 2));
    const sy = Math.max(0, Math.floor((srcH - cropSize) / 2));

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D indisponível.");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, cropSize, cropSize, 0, 0, size, size);

    return await canvasToOptimizedBlob(canvas, quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Valida, recorta 1:1 (256x256, qualidade 0.82) e envia foto de perfil do usuário:
 * 1) Tenta bucket `avatars` (`${userId}/profile.webp`)
 * 2) Tenta bucket `vera-assets` (`${userId}/avatars/profile.webp`)
 * 3) Fallback automático e silencioso: data URL WebP 160x160 leve para salvar no perfil/metadata.
 */
export async function uploadUserProfileAvatar(
  file: File,
  userId: string
): Promise<{ url: string; uploadedToBucket: boolean }> {
  if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
    throw new Error("Formato inválido. Use PNG, JPG ou WebP.");
  }
  if (file.size > MAX_AVATAR_INPUT_BYTES) {
    throw new Error("A imagem deve ter no máximo 5 MB.");
  }

  const { blob: mainBlob, contentType } = await compressSquareAvatar(file, 256, 0.82);
  const ext = contentType === "image/webp" ? "webp" : "jpg";
  const supabase = createSupabaseBrowserClient();

  if (supabase) {
    // 1) Tenta bucket `avatars`
    try {
      const pathA = `${userId}/profile.${ext}`;
      const { error: errA } = await supabase.storage
        .from(USER_AVATARS_BUCKET)
        .upload(pathA, mainBlob, {
          contentType,
          upsert: true,
          cacheControl: "3600",
        });
      if (!errA) {
        const { data } = supabase.storage
          .from(USER_AVATARS_BUCKET)
          .getPublicUrl(pathA);
        if (data?.publicUrl) {
          return {
            url: `${data.publicUrl}?v=${Date.now()}`,
            uploadedToBucket: true,
          };
        }
      }
    } catch {
      // Fallback para o próximo bucket
    }

    // 2) Tenta bucket `vera-assets`
    try {
      const pathB = `${userId}/avatars/profile.${ext}`;
      const { error: errB } = await supabase.storage
        .from(VERA_ASSETS_BUCKET)
        .upload(pathB, mainBlob, {
          contentType,
          upsert: true,
          cacheControl: "3600",
        });
      if (!errB) {
        const { data } = supabase.storage
          .from(VERA_ASSETS_BUCKET)
          .getPublicUrl(pathB);
        if (data?.publicUrl) {
          return {
            url: `${data.publicUrl}?v=${Date.now()}`,
            uploadedToBucket: true,
          };
        }
      }
    } catch {
      // Fallback silencioso para data URL leve
    }
  }

  // 3) Fallback automático e silencioso: 160x160 leve em data URL
  const { blob: lightBlob } = await compressSquareAvatar(file, 160, 0.78);
  const dataUrl = await blobToDataUrl(lightBlob);
  return { url: dataUrl, uploadedToBucket: false };
}

export async function removeUserProfileAvatarAssets(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  try {
    await supabase.storage
      .from(USER_AVATARS_BUCKET)
      .remove([`${userId}/profile.webp`, `${userId}/profile.jpg`]);
  } catch {
    // best-effort
  }
  try {
    await supabase.storage
      .from(VERA_ASSETS_BUCKET)
      .remove([`${userId}/avatars/profile.webp`, `${userId}/avatars/profile.jpg`]);
  } catch {
    // best-effort
  }
}
