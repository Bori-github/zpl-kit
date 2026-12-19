import type { ComponentProps } from 'react';
import CommandIcon from './command.svg?react';
import EnterIcon from './enter.svg?react';
import PlayIcon from './play.svg?react';
import { Button } from '@/shared/ui';

const KEYS = [
  { name: 'command', KeyIcon: CommandIcon },
  { name: 'enter', KeyIcon: EnterIcon },
];

export function ShortcutButton({ children, ...props }: ComponentProps<typeof Button>) {
  return (
    <Button variant="primary" aria-keyshortcuts="Meta+Enter Control+Enter" {...props}>
      <PlayIcon aria-hidden />
      {children}
      <span aria-hidden className="flex gap-0.5">
        {KEYS.map(({ name, KeyIcon }) => (
          <kbd
            key={name}
            className="flex size-[18px] items-center justify-center rounded border border-b-2 border-current/30 bg-current/6"
          >
            <KeyIcon className="size-3" />
          </kbd>
        ))}
      </span>
    </Button>
  );
}
