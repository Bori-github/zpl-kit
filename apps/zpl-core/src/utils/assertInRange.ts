/** ZPL 좌표, 크기 매개변수의 공통 상한 (`^FO`, `^LH`, `^LL`, `^A`, `^CF`) */
export const MAX_DOTS = 32000;

export function isInRange(value: number, min: number, max = Infinity): boolean {
  return Number.isFinite(value) && value >= min && value <= max;
}

export function assertInRange(
  rendererName: string,
  name: string,
  value: number,
  min: number,
  max = Infinity
): void {
  if (isInRange(value, min, max)) return;

  const range = max === Infinity ? `${min} 이상이어야` : `${min}~${max} 사이여야`;
  throw new Error(`${rendererName}: ${name}는 ${range} 합니다. (${name}=${value})`);
}
