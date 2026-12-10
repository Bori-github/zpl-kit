import type { InputHTMLAttributes } from 'react';
import { cn } from '@/shared/lib/utils';

export function NumberField({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="number"
      {...props}
      className={cn(
        'h-9 rounded-md border border-gray-700 bg-gray-850 px-2.5 text-sm text-gray-200 focus:border-gray-400 focus:outline-none font-mono',
        className
      )}
    />
  );
}
