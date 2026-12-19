import type { ReactNode } from 'react';
import { cn } from '@/shared/lib';

const TONES = {
  error: { role: 'alert', box: 'bg-red-500/10 text-red-300', dot: 'bg-red-500' },
  warn: { role: 'status', box: 'bg-amber-400/10 text-amber-300', dot: 'bg-amber-400' },
} as const;

interface BannerProps {
  tone: keyof typeof TONES;
  children: ReactNode;
}

export function Banner({ tone, children }: BannerProps) {
  const { role, box, dot } = TONES[tone];
  return (
    <p
      role={role}
      className={cn(
        'flex items-center gap-2.5 border-b border-gray-700 px-4 py-2 text-xs transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] starting:-translate-y-2 starting:opacity-0 motion-reduce:transition-none',
        box
      )}
    >
      <span aria-hidden className="relative flex size-1.5 shrink-0">
        {tone === 'warn' && (
          <span
            className={cn(
              'absolute size-full animate-ping rounded-full [animation-iteration-count:2] motion-reduce:animate-none',
              dot
            )}
          />
        )}
        <span className={cn('relative size-1.5 rounded-full', dot)} />
      </span>
      {children}
    </p>
  );
}
