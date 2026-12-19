import type { KeyboardEvent } from 'react';
import { cn } from '@/shared/lib';

export type TabTone = 'ok' | 'warn' | 'error' | 'idle';

export interface PanelTab<T extends string> {
  id: T;
  label: string;
  meta: string;
  tone: TabTone;
}

interface PanelTabsProps<T extends string> {
  label: string;
  idPrefix: string;
  tabs: PanelTab<T>[];
  value: T;
  onChange: (id: T) => void;
}

const TONE_CLASS: Record<TabTone, string> = {
  ok: 'bg-lime-400',
  warn: 'bg-amber-400',
  error: 'bg-red-500',
  idle: 'bg-gray-500',
};

export const tabId = (prefix: string, id: string) => `${prefix}-tab-${id}`;
export const panelId = (prefix: string, id: string) => `${prefix}-panel-${id}`;

export function PanelTabs<T extends string>({
  label,
  idPrefix,
  tabs,
  value,
  onChange,
}: PanelTabsProps<T>) {
  const select = (index: number) => {
    const next = tabs[(index + tabs.length) % tabs.length];
    onChange(next.id);
    document.getElementById(tabId(idPrefix, next.id))?.focus();
  };

  // WAI-ARIA tabs 패턴: ←, →, Home, End로 이동
  const handleKeyDown = (e: KeyboardEvent, index: number) => {
    const target = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: tabs.length - 1 }[
      e.key
    ];
    if (target === undefined) return;
    e.preventDefault();
    select(target);
  };

  return (
    <div role="tablist" aria-label={label} className="flex border-b border-gray-700 bg-gray-850">
      {tabs.map((tab, index) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            id={tabId(idPrefix, tab.id)}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={panelId(idPrefix, tab.id)}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={cn(
              'flex min-w-0 flex-1 flex-col items-start gap-0.5 border-b-2 px-4 py-2 text-left',
              selected
                ? 'border-lime-400 bg-gray-900 text-gray-200'
                : 'border-transparent text-gray-400 hover:text-gray-200'
            )}
          >
            <span className="flex items-center gap-2 text-sm">
              <span aria-hidden className={cn('size-1.5 rounded-full', TONE_CLASS[tab.tone])} />
              {tab.label}
            </span>
            <span className="truncate font-mono text-xs text-gray-500">{tab.meta}</span>
          </button>
        );
      })}
    </div>
  );
}
