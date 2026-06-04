import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Resolve an image path or URL. Paths starting with "/objects/" are uploaded
 * assets stored in Object Storage and are rewritten to go through the
 * /api/storage proxy. All other values (full URLs, /images/ paths, data URIs)
 * pass through unchanged.
 */
export function resolveImage(src: string | null | undefined): string | undefined {
  if (!src) return undefined;
  if (src.startsWith("/objects/")) return `/api/storage${src}`;
  return src;
}
