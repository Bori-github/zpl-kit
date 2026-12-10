import { cn } from '@/shared/lib/utils';

interface SegmentedControlProps<T extends string | number> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function SegmentedControl<T extends string | number>({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'flex gap-px overflow-hidden rounded-md border border-gray-700 bg-gray-700',
        className
      )}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'h-8 px-2 text-xs',
              selected ? 'bg-gray-700 text-white' : 'bg-gray-850 text-gray-400 hover:text-gray-200'
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
