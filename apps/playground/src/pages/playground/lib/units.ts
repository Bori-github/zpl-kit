export const UNITS = {
  mm: { label: 'mm', mmPerUnit: 1, step: 1 },
  cm: { label: 'cm', mmPerUnit: 10, step: 0.1 },
  in: { label: 'inch', mmPerUnit: 25.4, step: 0.01 },
} as const;
export type LengthUnit = keyof typeof UNITS;

export const fromMm = (mm: number, unit: LengthUnit) => mm / UNITS[unit].mmPerUnit;
export const toMm = (value: number, unit: LengthUnit) => value * UNITS[unit].mmPerUnit;

export const toDots = (mm: number, dpmm: number) => Math.round(mm * dpmm);
