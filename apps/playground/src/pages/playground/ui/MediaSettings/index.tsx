import { useState } from 'react';
import { DPMM_VALUES, LABEL_MAX_MM } from '../../api/labelary';
import { NumberField, SelectBox } from '@/shared/ui';
import { fromMm, toMm, UNITS, type LengthUnit } from '../../lib/units';
import { isSize } from '../../model/label-settings';
import type { LabelaryDpmm } from '../../model/types';

const DPI: Record<LabelaryDpmm, number> = { 6: 152, 8: 203, 12: 300, 24: 600 };

const toUnit = (mm: number, unit: LengthUnit) => Number(fromMm(mm, unit).toFixed(3));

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

interface SizeFieldProps {
  label: string;
  testId: string;
  mm: number;
  unit: LengthUnit;
  onChange: (mm: number) => void;
}

function SizeField({ label, testId, mm, unit, onChange }: SizeFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = (input: HTMLInputElement) => {
    if (draft === null) return true;
    if (input.valueAsNumber !== toUnit(mm, unit)) {
      const next = toMm(input.valueAsNumber, unit);
      if (!isSize(next)) return false;
      onChange(next);
    }
    setDraft(null);
    return true;
  };

  return (
    <label className={labelClassName}>
      {label}
      <NumberField
        data-testid={testId}
        value={draft ?? toUnit(mm, unit)}
        min={toUnit(1, unit)}
        max={toUnit(LABEL_MAX_MM, unit)}
        step={UNITS[unit].step}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit(e.currentTarget);
        }}
        onBlur={(e) => {
          if (!commit(e.currentTarget)) setDraft(null);
        }}
        className="w-20 out-of-range:border-amber-400 focus:out-of-range:border-amber-400"
      />
    </label>
  );
}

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
  return (
    <div className="flex flex-wrap items-end gap-3 border-t border-gray-700 bg-gray-850 px-4 py-3.5">
      <span className="self-center font-mono text-xs tracking-widest text-gray-500">MEDIA</span>

      <SizeField
        label="너비"
        testId="width-input"
        mm={widthMm}
        unit={unit}
        onChange={onWidthChange}
      />

      <SizeField
        label="높이"
        testId="height-input"
        mm={heightMm}
        unit={unit}
        onChange={onHeightChange}
      />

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
