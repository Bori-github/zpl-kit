export type ObjectValues<T extends Record<string, unknown>> = T[keyof T];

/** 모든 필드 렌더러가 공통으로 받는 속성. `renderFieldStart`가 `^FO`, `^FR`로 출력 */
export interface FieldStartProps {
  fieldOriginX?: number;
  fieldOriginY?: number;
  fieldReverse?: boolean;
}
