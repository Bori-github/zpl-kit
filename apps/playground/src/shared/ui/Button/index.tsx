import type { ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/shared/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-md disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        primary: 'bg-lime-400 font-bold text-gray-850 disabled:bg-gray-750 disabled:text-gray-600',
        secondary:
          'border border-gray-700 text-gray-200 hover:border-gray-400 disabled:border-gray-750 disabled:text-gray-600',
      },
      size: {
        md: 'h-9 px-4 text-sm',
        sm: 'h-8 px-2.5 text-sm',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  }
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export function Button({ variant, size, className, type = 'button', ...props }: ButtonProps) {
  return (
    <button type={type} {...props} className={cn(buttonVariants({ variant, size }), className)} />
  );
}
