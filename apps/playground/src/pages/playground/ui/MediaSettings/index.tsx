import { useState } from 'react';
import { flushSync } from 'react-dom';
import { DPMM_VALUES, isValidSizeMm, LABEL_MAX_MM, LABEL_MIN_MM } from '../../api/labelary';
import { NumberField, SelectBox } from '@/shared/ui';
import { fromMm, toMm, UNITS, type LengthUnit } from '../../lib/units';
import type { LabelaryDpmm } from '../../model/types';

const DPI: Record<LabelaryDpmm, number> = { 6: 152, 8: 203, 12: 300, 24: 600 };

const toUnit = (mm: number, unit: LengthUnit) => Number(fromMm(mm, unit).toFixed(3));

interface MediaSettingsProps {
  widthMm: number;
  heightMm: number;
  dpmm: LabelaryDpmm;
  unit: LengthUnit;
  canChangeSize: boolean;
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
  disabled: boolean;
  onChange: (mm: number) => void;
}

function SizeField({ label, testId, mm, unit, disabled, onChange }: SizeFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = (input: HTMLInputElement) => {
    if (input.valueAsNumber !== toUnit(mm, unit)) {
      const next = toMm(input.valueAsNumber, unit);
      if (!isValidSizeMm(next)) return;
      onChange(next);
    }
    setDraft(null);
  };

  return (
    <label className={labelClassName}>
      {label}
      <NumberField
        data-testid={testId}
        value={draft ?? toUnit(mm, unit)}
        min={toUnit(LABEL_MIN_MM, unit)}
        max={toUnit(LABEL_MAX_MM, unit)}
        step={UNITS[unit].step}
        disabled={disabled}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          // flushSync: window keydown(Cmd/Ctrl+Enter) 처리 전에 반영 값 렌더링
          if (e.key === 'Enter') flushSync(() => commit(e.currentTarget));
        }}
        onBlur={(e) => {
          commit(e.currentTarget);
          setDraft(null);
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
  canChangeSize,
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
        disabled={!canChangeSize}
        onChange={onWidthChange}
      />

      <SizeField
        label="높이"
        testId="height-input"
        mm={heightMm}
        unit={unit}
        disabled={!canChangeSize}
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
          disabled={!canChangeSize}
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
