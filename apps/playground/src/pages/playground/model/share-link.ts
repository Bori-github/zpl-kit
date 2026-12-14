import { sanitizeLabel, type LabelSettings } from './label-settings';

export const SHARE_URL_MAX_LENGTH = 32_000;
const HASH_PREFIX = '#label=';

function toBase64Url(text: string) {
  let binary = '';
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string) {
  const binary = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
}

export function buildShareUrl(label: LabelSettings) {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}${HASH_PREFIX}${toBase64Url(JSON.stringify(label))}`;
}

export function clearSharedLabel() {
  const { hash, pathname, search } = window.location;
  if (hash.startsWith(HASH_PREFIX)) window.history.replaceState(null, '', `${pathname}${search}`);
}

export function readSharedLabel(): Partial<LabelSettings> | null {
  const { hash } = window.location;
  if (!hash.startsWith(HASH_PREFIX)) return null;
  try {
    return sanitizeLabel(JSON.parse(fromBase64Url(hash.slice(HASH_PREFIX.length))));
  } catch {
    return null;
  }
}
