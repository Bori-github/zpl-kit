import type { InputHTMLAttributes } from 'react';
import { cn } from '@/shared/lib';

export function NumberField({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type="number"
      {...props}
      className={cn(
        'h-9 rounded-md border border-gray-700 bg-gray-850 px-2.5 text-sm text-gray-200 focus:border-gray-400 focus:outline-none font-mono read-only:cursor-not-allowed read-only:text-gray-600',
        className
      )}
    />
  );
}
