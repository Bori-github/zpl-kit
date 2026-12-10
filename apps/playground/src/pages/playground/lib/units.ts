export const UNITS = {
  mm: { label: 'mm', mmPerUnit: 1, step: 1 },
  cm: { label: 'cm', mmPerUnit: 10, step: 0.1 },
  in: { label: 'inch', mmPerUnit: 25.4, step: 0.01 },
} as const;
export type LengthUnit = keyof typeof UNITS;

export function mmToInch(mm: number): number {
  return mm / UNITS.in.mmPerUnit;
}
