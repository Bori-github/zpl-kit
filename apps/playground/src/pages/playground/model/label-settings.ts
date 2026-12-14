import { isValidDpmm, LABEL_MAX_MM } from '../api/labelary';
import { UNITS, type LengthUnit } from '../lib/units';
import type { LabelaryDpmm, LabelaryQuality, LabelaryRotation } from './types';

export interface LabelSettings {
  zpl: string;
  widthMm: number;
  heightMm: number;
  dpmm: LabelaryDpmm;
  unit: LengthUnit;
  quality: LabelaryQuality;
  rotation: LabelaryRotation;
}

export const DEFAULT_LABEL: LabelSettings = {
  zpl: '',
  widthMm: 75,
  heightMm: 50,
  dpmm: 8,
  unit: 'mm',
  quality: 'Grayscale',
  rotation: 0,
};

export const withDefaults = (label: Partial<LabelSettings>): LabelSettings => ({
  ...DEFAULT_LABEL,
  ...label,
});

export const isSize = (v: unknown): v is number =>
  typeof v === 'number' && v >= 1 && v <= LABEL_MAX_MM;

export function sanitizeLabel(data: unknown): Partial<LabelSettings> {
  if (!data || typeof data !== 'object') return {};
  const d = data as Record<string, unknown>;
  const label: Partial<LabelSettings> = {};
  if (typeof d.zpl === 'string') label.zpl = d.zpl;
  if (isSize(d.widthMm)) label.widthMm = d.widthMm;
  if (isSize(d.heightMm)) label.heightMm = d.heightMm;
  if (isValidDpmm(d.dpmm)) label.dpmm = d.dpmm;
  if (Object.keys(UNITS).includes(d.unit as string)) label.unit = d.unit as LengthUnit;
  if (['Grayscale', 'Bitonal'].includes(d.quality as string))
    label.quality = d.quality as LabelaryQuality;
  if ([0, 90, 180, 270].includes(d.rotation as number))
    label.rotation = d.rotation as LabelaryRotation;
  return label;
}
