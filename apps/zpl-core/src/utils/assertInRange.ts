/** `NaN`은 모든 비교 연산이 `false`를 반환하므로 범위 밖으로 판정 */
export function isInRange(value: number, min: number, max = Infinity): boolean {
  return value >= min && value <= max;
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
