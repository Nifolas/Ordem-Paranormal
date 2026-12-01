"use client";

export function slugifyFilename(value: string): string {
  const slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "criatura";
}

function extractExtension(imageUrl: string, mimeType?: string): string {
  const cleanUrl = imageUrl.split(/[?#]/)[0];
  const match = cleanUrl.match(/\.([a-z0-9]{2,5})$/i);
  if (match) return match[1].toLowerCase();
  if (mimeType?.includes("webp")) return "webp";
  if (mimeType?.includes("jpeg") || mimeType?.includes("jpg")) return "jpg";
  return "png";
}

export async function downloadTransparentImage(
  imageUrl: string,
  filenameSlug: string
): Promise<void> {
  if (!imageUrl || typeof window === "undefined") return;
  const response = await fetch(imageUrl);
  if (!response.ok) {
    throw new Error(`Falha ao baixar imagem (${response.status})`);
  }
  const blob = await response.blob();
  const ext = extractExtension(imageUrl, blob.type);
  const safeSlug = slugifyFilename(filenameSlug);

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${safeSlug}.${ext}`;
  link.rel = "noopener noreferrer";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
