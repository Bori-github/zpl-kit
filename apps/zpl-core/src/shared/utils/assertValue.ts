import { isInRange } from './assertInRange';

export function assertIntegerInRange(
  rendererName: string,
  name: string,
  value: number,
  min: number,
  max: number
): void {
  if (Number.isInteger(value) && isInRange(value, min, max)) return;
  throw new Error(`${rendererName}: ${name}는 ${min}~${max} 정수여야 합니다. (${name}=${value})`);
}

export function assertOneOf(
  rendererName: string,
  name: string,
  value: string,
  allowed: readonly string[]
): void {
  if (allowed.includes(value)) return;
  throw new Error(
    `${rendererName}: ${name}는 ${allowed.join(', ')} 중 하나여야 합니다. (${name}=${value})`
  );
}

const FONT_NAME = /^[A-Z0-9]$/;

export function assertFontName(rendererName: string, name: string, value: string): void {
  if (typeof value === 'string' && FONT_NAME.test(value)) return;
  throw new Error(`${rendererName}: ${name}는 A~Z, 0~9 중 한 글자여야 합니다. (${name}=${value})`);
}

export function assertBoolean(rendererName: string, name: string, value: unknown): void {
  if (typeof value === 'boolean') return;
  throw new Error(`${rendererName}: ${name}는 boolean이어야 합니다. (${name}=${String(value)})`);
}
