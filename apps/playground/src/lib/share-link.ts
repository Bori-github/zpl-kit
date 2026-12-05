import type { LastLabel } from '@/lib/last-label';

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

const isSize = (v: unknown) => typeof v === 'number' && v >= 1 && v <= 381;

function sanitize(data: Record<string, unknown>): Partial<LastLabel> {
  const label: Partial<LastLabel> = {};
  if (typeof data.zpl === 'string') label.zpl = data.zpl;
  if (isSize(data.widthMm)) label.widthMm = data.widthMm as number;
  if (isSize(data.heightMm)) label.heightMm = data.heightMm as number;
  if ([6, 8, 12, 24].includes(data.dpmm as number)) label.dpmm = data.dpmm as LastLabel['dpmm'];
  if (['mm', 'cm', 'in'].includes(data.unit as string)) label.unit = data.unit as LastLabel['unit'];
  if (['Grayscale', 'Bitonal'].includes(data.quality as string))
    label.quality = data.quality as LastLabel['quality'];
  if ([0, 90, 180, 270].includes(data.rotation as number))
    label.rotation = data.rotation as LastLabel['rotation'];
  return label;
}

export function buildShareUrl(label: LastLabel) {
  const { origin, pathname } = window.location;
  return `${origin}${pathname}${HASH_PREFIX}${toBase64Url(JSON.stringify(label))}`;
}

export function clearSharedLabel() {
  const { hash, pathname, search } = window.location;
  if (hash.startsWith(HASH_PREFIX)) window.history.replaceState(null, '', `${pathname}${search}`);
}

export function readSharedLabel(): Partial<LastLabel> | null {
  const { hash } = window.location;
  if (!hash.startsWith(HASH_PREFIX)) return null;
  try {
    const data: unknown = JSON.parse(fromBase64Url(hash.slice(HASH_PREFIX.length)));
    return data && typeof data === 'object' ? sanitize(data as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
