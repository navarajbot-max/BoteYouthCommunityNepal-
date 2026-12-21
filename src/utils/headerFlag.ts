/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const HEADER_FLAG_MAX_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_HEADER_FLAG_MIMES = [
  'image/gif',
  'image/png',
  'image/webp',
  'image/jpeg'
] as const;

export type AllowedHeaderFlagMime = (typeof ALLOWED_HEADER_FLAG_MIMES)[number];

export interface HeaderFlagValidationResult {
  valid: boolean;
  mimeType?: AllowedHeaderFlagMime;
  error?: string;
}

/**
 * Validates a selected header flag file without altering or re-encoding it.
 * Explicitly allows animated GIF (.gif / image/gif) up to 5 MB.
 */
export function validateHeaderFlagFile(file: File): HeaderFlagValidationResult {
  if (!file) {
    return { valid: false, error: 'Please select an image file.' };
  }

  const lowerName = (file.name || '').toLowerCase();
  const rawType = (file.type || '').toLowerCase();

  let detectedMime: AllowedHeaderFlagMime | undefined;
  if (rawType === 'image/gif' || (!rawType && lowerName.endsWith('.gif')) || lowerName.endsWith('.gif')) {
    detectedMime = 'image/gif';
  } else if (rawType === 'image/png' || (!rawType && lowerName.endsWith('.png'))) {
    detectedMime = 'image/png';
  } else if (rawType === 'image/webp' || (!rawType && lowerName.endsWith('.webp'))) {
    detectedMime = 'image/webp';
  } else if (rawType === 'image/jpeg' || rawType === 'image/jpg' || (!rawType && (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')))) {
    detectedMime = 'image/jpeg';
  }

  if (!detectedMime || !ALLOWED_HEADER_FLAG_MIMES.includes(detectedMime)) {
    return {
      valid: false,
      error: 'Unsupported format. Please upload an animated GIF (.gif), PNG, WebP, or JPEG image.'
    };
  }

  if (file.size === 0) {
    return { valid: false, error: 'Selected file is empty.' };
  }

  if (file.size > HEADER_FLAG_MAX_BYTES) {
    return {
      valid: false,
      error: `File is too large (${formatFlagBytes(file.size)}). Maximum allowed size is 5 MB.`
    };
  }

  return { valid: true, mimeType: detectedMime };
}

/**
 * Reads the exact unmodified raw bytes of a file as a base64 Data URL.
 * Never routes through HTML5 canvas or image compression so animated GIF frames remain intact.
 */
export function readRawHeaderFlagAsDataUrl(file: File, expectedMime?: AllowedHeaderFlagMime): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Could not read file contents.'));
        return;
      }
      // Normalize octet-stream data URLs when browser omits MIME for .gif files
      if (expectedMime && result.startsWith('data:application/octet-stream;base64,')) {
        resolve(result.replace('data:application/octet-stream;base64,', `data:${expectedMime};base64,`));
        return;
      }
      resolve(result);
    };
    reader.onerror = () => reject(new Error('Failed to read the selected image file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Ensures dynamic flag URLs use safe protocols and never allow javascript:/unsafe data URIs.
 */
export function isSafeHeaderFlagUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/api/uploads/')) return true;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return true;
  if (/^data:image\/(gif|png|webp|jpeg|jpg);base64,/i.test(trimmed)) return true;
  return false;
}

/**
 * Returns the resolved flag URL with a cache-busting version query parameter when available.
 */
export function resolveHeaderFlagUrl(url?: string | null, version?: string | null): string {
  if (!isSafeHeaderFlagUrl(url)) return '';
  const trimmed = url!.trim();
  if (trimmed.startsWith('data:')) return trimmed;
  const normalized = trimmed.startsWith('/api/uploads/')
    ? trimmed.replace(/^\/api\/uploads\//, '/uploads/')
    : trimmed;

  if (!version || /[?&]v=/.test(normalized)) {
    return normalized;
  }
  const sep = normalized.includes('?') ? '&' : '?';
  return `${normalized}${sep}v=${encodeURIComponent(version)}`;
}

export function formatFlagBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
