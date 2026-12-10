import type { ReactNode } from 'react';
import { Children } from 'react';

/** React가 나눈 문자열, 숫자 자식(예: `합계 {n}개` → `['합계 ', n, '개']`)을 하나의 문자열로 결합 */
export function toText(componentName: string, children: ReactNode): string {
  const text = Children.toArray(children)
    .map((child) => {
      if (typeof child === 'string' || typeof child === 'number') return String(child);
      throw new Error(`${componentName}: 자식은 문자열 또는 숫자여야 합니다.`);
    })
    .join('');
  if (text === '') throw new Error(`${componentName}: 자식은 비어 있을 수 없습니다.`);
  return text;
}
