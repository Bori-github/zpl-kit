export type ObjectValues<T extends Record<string, unknown>> = T[keyof T];

export interface FieldStartProps {
  fieldOriginX?: number;
  fieldOriginY?: number;
  fieldReverse?: boolean;
}
