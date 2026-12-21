/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const DEFAULT_OG_IMAGE_URL =
  'https://boteyouthcommunity.org.np/uploads/header_logo_1789693984575_mmutt.png';

export interface OgImageNormalizationResult {
  valid: boolean;
  originalUrl: string;
  normalizedUrl: string;
  isGoogleDrive: boolean;
  fileId: string | null;
  error?: string;
}

const DRIVE_FILE_ID_REGEX = /^[A-Za-z0-9_-]{10,120}$/;

/**
 * Blocks loopback, private RFC1918, and link-local cloud metadata hostnames
 * to avoid SSRF / unsafe internal targets.
 */
function isBlockedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().trim();
  if (!lower) return true;
  if (
    lower === 'localhost' ||
    lower === '0.0.0.0' ||
    lower === '[::1]' ||
    lower === '::1' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  const ipv4Match = lower.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
  }
  return false;
}

/**
 * Extracts a Google Drive FILE_ID from common share/embed URL formats:
 * - https://drive.google.com/file/d/{FILE_ID}/view?usp=sharing
 * - https://drive.google.com/open?id={FILE_ID}
 * - https://drive.google.com/uc?export=view&id={FILE_ID}
 * - https://drive.google.com/thumbnail?id={FILE_ID}
 * - https://lh3.googleusercontent.com/d/{FILE_ID}
 */
export function extractGoogleDriveFileId(parsed: URL): string | null {
  const host = parsed.hostname.toLowerCase();
  const isDriveHost =
    host === 'drive.google.com' ||
    host === 'docs.google.com' ||
    host === 'drive.usercontent.google.com';
  const isGoogleUserContent =
    host === 'lh3.googleusercontent.com' ||
    host === 'lh4.googleusercontent.com' ||
    host === 'lh5.googleusercontent.com' ||
    host === 'lh6.googleusercontent.com';

  if (isGoogleUserContent) {
    const match = parsed.pathname.match(/^\/d\/([A-Za-z0-9_-]{10,120})(?:[/?#]|$)/);
    if (match && DRIVE_FILE_ID_REGEX.test(match[1])) {
      return match[1];
    }
    return null;
  }

  if (!isDriveHost) return null;

  // Format: /file/d/{FILE_ID}/... or /d/{FILE_ID}/...
  const pathMatch = parsed.pathname.match(/\/(?:file\/)?d\/([A-Za-z0-9_-]{10,120})(?:\/|$)/);
  if (pathMatch && DRIVE_FILE_ID_REGEX.test(pathMatch[1])) {
    return pathMatch[1];
  }

  // Format: ?id={FILE_ID} (covers /open?id=, /uc?export=view&id=, /thumbnail?id=)
  const queryId = parsed.searchParams.get('id');
  if (queryId && DRIVE_FILE_ID_REGEX.test(queryId.trim())) {
    return queryId.trim();
  }

  return null;
}

/**
 * Validates and normalizes an input HTTPS image URL or Google Drive share link
 * into a direct embeddable/scrapable HTTPS image URL.
 */
export function normalizeOgImageUrl(rawInput: string): OgImageNormalizationResult {
  const originalUrl = typeof rawInput === 'string' ? rawInput.trim() : '';

  if (!originalUrl) {
    return {
      valid: false,
      originalUrl: '',
      normalizedUrl: '',
      isGoogleDrive: false,
      fileId: null,
      error: 'Please enter a valid HTTPS image URL or Google Drive share link.'
    };
  }

  if (originalUrl.length > 2048) {
    return {
      valid: false,
      originalUrl,
      normalizedUrl: '',
      isGoogleDrive: false,
      fileId: null,
      error: 'URL is too long (maximum 2048 characters).'
    };
  }

  // Disallow control characters, quotes, or angle brackets
  if (/[\u0000-\u001F\u007F<>"'`]/.test(originalUrl)) {
    return {
      valid: false,
      originalUrl,
      normalizedUrl: '',
      isGoogleDrive: false,
      fileId: null,
      error: 'URL contains invalid characters.'
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(originalUrl);
  } catch {
    return {
      valid: false,
      originalUrl,
      normalizedUrl: '',
      isGoogleDrive: false,
      fileId: null,
      error: 'Malformed URL. Please paste a full https:// image URL or Google Drive share link.'
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      valid: false,
      originalUrl,
      normalizedUrl: '',
      isGoogleDrive: false,
      fileId: null,
      error: 'Only secure HTTPS URLs (https://...) are allowed.'
    };
  }

  if (isBlockedHost(parsed.hostname)) {
    return {
      valid: false,
      originalUrl,
      normalizedUrl: '',
      isGoogleDrive: false,
      fileId: null,
      error: 'That hostname is not permitted. Use a public HTTPS image URL or Google Drive link.'
    };
  }

  const host = parsed.hostname.toLowerCase();
  const isDriveDomain =
    host === 'drive.google.com' ||
    host === 'docs.google.com' ||
    host === 'drive.usercontent.google.com';

  const fileId = extractGoogleDriveFileId(parsed);
  if (fileId) {
    return {
      valid: true,
      originalUrl,
      normalizedUrl: `https://lh3.googleusercontent.com/d/${fileId}`,
      isGoogleDrive: true,
      fileId
    };
  }

  if (isDriveDomain) {
    return {
      valid: false,
      originalUrl,
      normalizedUrl: '',
      isGoogleDrive: true,
      fileId: null,
      error:
        'Could not extract a Google Drive FILE_ID. Use a link like https://drive.google.com/file/d/FILE_ID/view or ?id=FILE_ID.'
    };
  }

  return {
    valid: true,
    originalUrl,
    normalizedUrl: parsed.toString(),
    isGoogleDrive: false,
    fileId: null
  };
}

/**
 * Escapes characters that could break out of an HTML attribute or inject markup.
 */
export function escapeHtmlAttribute(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/`/g, '&#96;');
}
