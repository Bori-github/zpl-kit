import ChevronIcon from './chevron.svg?react';
import { Button } from '@/shared/ui';

interface LabelNavProps {
  index: number;
  total: number;
  disabled: boolean;
  onChange: (index: number) => void;
}

export function LabelNav({ index, total, disabled, onChange }: LabelNavProps) {
  if (total <= 1) return null;

  return (
    <div
      role="group"
      aria-label="라벨 이동"
      className="flex items-center gap-1.5 border-b border-l border-gray-700 bg-gray-850 px-3"
    >
      <Button
        size="sm"
        aria-label="이전 라벨"
        disabled={disabled || index === 0}
        onClick={() => onChange(index - 1)}
        className="px-1.5"
      >
        <ChevronIcon aria-hidden className="rotate-90" />
      </Button>
      <span aria-live="polite" className="min-w-12 text-center font-mono text-xs text-gray-200">
        {index + 1} / {total}
      </span>
      <Button
        size="sm"
        aria-label="다음 라벨"
        disabled={disabled || index >= total - 1}
        onClick={() => onChange(index + 1)}
        className="px-1.5"
      >
        <ChevronIcon aria-hidden className="-rotate-90" />
      </Button>
    </div>
  );
}
