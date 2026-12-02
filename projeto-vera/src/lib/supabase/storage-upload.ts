"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export const VERA_ASSETS_BUCKET = "vera-assets";
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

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
