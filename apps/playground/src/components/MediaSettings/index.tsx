import { DPMM_VALUES, LABEL_MAX_MM } from '@/api/labelary';
import { NumberField } from '@/shared/ui/NumberField';
import { SelectBox } from '@/shared/ui/SelectBox';
import type { LabelaryDpmm } from '@/types/zpl-preview';

const DPI: Record<LabelaryDpmm, number> = { 6: 152, 8: 203, 12: 300, 24: 600 };

const UNITS = {
  mm: { label: 'mm', mmPerUnit: 1, step: 1 },
  cm: { label: 'cm', mmPerUnit: 10, step: 0.1 },
  in: { label: 'inch', mmPerUnit: 25.4, step: 0.01 },
} as const;
export type LengthUnit = keyof typeof UNITS;

const toUnit = (mm: number, unit: LengthUnit) => Number((mm / UNITS[unit].mmPerUnit).toFixed(3));
const toMm = (value: number, unit: LengthUnit) => value * UNITS[unit].mmPerUnit;

interface MediaSettingsProps {
  widthMm: number;
  heightMm: number;
  dpmm: LabelaryDpmm;
  unit: LengthUnit;
  onWidthChange: (v: number) => void;
  onHeightChange: (v: number) => void;
  onDpmmChange: (v: LabelaryDpmm) => void;
  onUnitChange: (v: LengthUnit) => void;
}

const labelClassName = 'flex flex-col gap-1 text-xs text-gray-400';

export function MediaSettings({
  widthMm,
  heightMm,
  dpmm,
  unit,
  onWidthChange,
  onHeightChange,
  onDpmmChange,
  onUnitChange,
}: MediaSettingsProps) {
  const { step } = UNITS[unit];

  return (
    <div className="flex flex-wrap items-end gap-3 border-t border-gray-700 bg-gray-850 px-4 py-3.5">
      <span className="self-center font-mono text-xs tracking-widest text-gray-500">MEDIA</span>

      <label className={labelClassName}>
        너비
        <NumberField
          data-testid="width-input"
          value={toUnit(widthMm, unit)}
          min={toUnit(1, unit)}
          max={toUnit(LABEL_MAX_MM, unit)}
          step={step}
          onChange={(e) => onWidthChange(toMm(Number(e.target.value), unit))}
          className="w-20"
        />
      </label>

      <label className={labelClassName}>
        높이
        <NumberField
          data-testid="height-input"
          value={toUnit(heightMm, unit)}
          min={toUnit(1, unit)}
          max={toUnit(LABEL_MAX_MM, unit)}
          step={step}
          onChange={(e) => onHeightChange(toMm(Number(e.target.value), unit))}
          className="w-20"
        />
      </label>

      <label className={labelClassName}>
        단위
        <SelectBox
          value={unit}
          onChange={(e) => onUnitChange(e.target.value as LengthUnit)}
          className="w-24"
        >
          {(Object.keys(UNITS) as LengthUnit[]).map((u) => (
            <option key={u} value={u}>
              {UNITS[u].label}
            </option>
          ))}
        </SelectBox>
      </label>

      <label className={labelClassName}>
        해상도
        <SelectBox
          data-testid="dpmm-select"
          value={dpmm}
          onChange={(e) => onDpmmChange(Number(e.target.value) as LabelaryDpmm)}
          className="w-[180px]"
        >
          {DPMM_VALUES.map((v) => (
            <option key={v} value={v}>
              {v} dpmm ({DPI[v]} dpi)
            </option>
          ))}
        </SelectBox>
      </label>
    </div>
  );
}
