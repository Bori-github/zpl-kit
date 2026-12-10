import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CheckIcon } from '@/shared/assets/icons';
import { cn } from '@/shared/lib/utils';
import { Button, type ButtonProps } from '@/shared/ui/Button';

const COPIED_DURATION_MS = 2000;
const ICON_SWAP_CLASS =
  '[grid-area:1/1] transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none';

interface CopyButtonProps extends Omit<ButtonProps, 'onClick' | 'children'> {
  label: string;
  icon?: ReactNode;
  copiedMessage: string;
  onCopy: () => Promise<boolean>;
}

export function CopyButton({
  label,
  icon,
  copiedMessage,
  onCopy,
  className,
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleClick = async () => {
    if (!(await onCopy())) return;
    setCopied(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), COPIED_DURATION_MS);
  };

  return (
    <>
      <Button
        {...props}
        onClick={handleClick}
        className={cn(
          'overflow-hidden transition-colors duration-300 motion-reduce:transition-none',
          copied && 'border-lime-400/60 hover:border-lime-400/60',
          className
        )}
      >
        <span aria-hidden className="grid">
          <span className={cn(ICON_SWAP_CLASS, copied && 'scale-50 opacity-0')}>{icon}</span>
          <span className={cn(ICON_SWAP_CLASS, 'text-lime-400', !copied && 'scale-50 opacity-0')}>
            <CheckIcon />
          </span>
        </span>
        <span
          className={cn(
            'transition-colors duration-300 motion-reduce:transition-none',
            copied && 'text-lime-400'
          )}
        >
          {label}
        </span>
      </Button>
      <span role="status" className="sr-only">
        {copied ? copiedMessage : ''}
      </span>
    </>
  );
}
