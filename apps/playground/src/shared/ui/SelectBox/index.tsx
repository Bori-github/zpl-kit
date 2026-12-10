import type { SelectHTMLAttributes } from 'react';
import { ChevronDownIcon } from '@/shared/assets/icons';
import { cn } from '@/shared/lib/utils';

export function SelectBox({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={cn('relative', className)}>
      <select
        {...props}
        className="h-9 rounded-md border border-gray-700 bg-gray-850 px-2.5 text-sm text-gray-200 focus:border-gray-400 focus:outline-none w-full appearance-none pr-8"
      >
        {children}
      </select>
      <ChevronDownIcon
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-gray-200"
      />
    </div>
  );
}
