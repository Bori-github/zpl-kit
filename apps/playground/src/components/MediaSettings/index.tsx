import { NumberField } from '@/shared/ui/NumberField';
import { SelectBox } from '@/shared/ui/SelectBox';
import type { LabelaryDpmm } from '@/types/zpl-preview';

const DPMM_OPTIONS: LabelaryDpmm[] = [6, 8, 12, 24];
const DPI: Record<LabelaryDpmm, number> = { 6: 152, 8: 203, 12: 300, 24: 600 };

interface MediaSettingsProps {
  widthMm: number;
  heightMm: number;
  dpmm: LabelaryDpmm;
  onWidthChange: (v: number) => void;
  onHeightChange: (v: number) => void;
  onDpmmChange: (v: LabelaryDpmm) => void;
}

const labelClassName = 'flex flex-col gap-1 text-xs text-gray-400';

export function MediaSettings({
  widthMm,
  heightMm,
  dpmm,
  onWidthChange,
  onHeightChange,
  onDpmmChange,
}: MediaSettingsProps) {
  return (
    <div className="flex flex-wrap items-end gap-3 border-t border-gray-700 bg-gray-850 px-4 py-3.5">
      <span className="self-center font-mono text-xs tracking-widest text-gray-500">MEDIA</span>

      <label className={labelClassName}>
        너비 (mm)
        <NumberField
          data-testid="width-input"
          value={widthMm}
          min={1}
          max={381}
          onChange={(e) => onWidthChange(Number(e.target.value))}
          className="w-20"
        />
      </label>

      <label className={labelClassName}>
        높이 (mm)
        <NumberField
          data-testid="height-input"
          value={heightMm}
          min={1}
          max={381}
          onChange={(e) => onHeightChange(Number(e.target.value))}
          className="w-20"
        />
      </label>

      <label className={labelClassName}>
        해상도
        <SelectBox
          data-testid="dpmm-select"
          value={dpmm}
          onChange={(e) => onDpmmChange(Number(e.target.value) as LabelaryDpmm)}
          className="w-[180px]"
        >
          {DPMM_OPTIONS.map((v) => (
            <option key={v} value={v}>
              {v} dpmm ({DPI[v]} dpi)
            </option>
          ))}
        </SelectBox>
      </label>
    </div>
  );
}
