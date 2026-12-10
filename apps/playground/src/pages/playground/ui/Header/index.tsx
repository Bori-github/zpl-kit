import { useId } from 'react';
import CommandIcon from './command.svg?react';
import EnterIcon from './enter.svg?react';
import LinkIcon from './link.svg?react';
import logoUrl from './logo.svg';
import PlayIcon from './play.svg?react';
import { Button, CopyButton, SelectBox } from '@/shared/ui';
import type { Example } from '../../model/types';

interface HeaderProps {
  examples: Example[];
  exampleId: string;
  onExampleChange: (id: string) => void;
  onPreview: () => void;
  isPreviewDisabled: boolean;
  retryCountdown: number;
  saveLastLabel: boolean;
  onSaveLastLabelChange: (saveLastLabel: boolean) => void;
  canShare: boolean;
  shareError: string | null;
  onShare: () => Promise<boolean>;
}

export function Header({
  examples,
  exampleId,
  onExampleChange,
  onPreview,
  isPreviewDisabled,
  retryCountdown,
  saveLastLabel,
  onSaveLastLabelChange,
  canShare,
  shareError,
  onShare,
}: HeaderProps) {
  const saveLastLabelHintId = useId();

  return (
    <header className="flex flex-wrap items-center gap-x-5 gap-y-2.5 border-b border-gray-700 bg-gray-800 px-5 py-2.5">
      <div className="flex items-center gap-3">
        <h1 className="m-0">
          <img
            src={logoUrl}
            alt="zpl-kit"
            width={102}
            height={22}
            className="block h-[22px] w-auto"
          />
        </h1>
        <span className="font-mono text-xs text-gray-400">playground</span>
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-400">
        예제
        <SelectBox
          data-testid="example-select"
          value={exampleId}
          onChange={(e) => onExampleChange(e.target.value)}
          className="w-[140px]"
        >
          <option value="" disabled>
            선택
          </option>
          {examples.map((example) => (
            <option key={example.id} value={example.id}>
              {example.label}
            </option>
          ))}
        </SelectBox>
      </label>

      <div className="ml-auto flex items-center gap-2">
        <label className="flex items-center gap-2 text-sm text-gray-200">
          <input
            type="checkbox"
            checked={saveLastLabel}
            onChange={(e) => onSaveLastLabelChange(e.target.checked)}
            aria-describedby={saveLastLabelHintId}
            className="size-4 accent-lime-400"
          />
          마지막 라벨 저장하기
        </label>
        <span id={saveLastLabelHintId} className="text-xs text-gray-500">
          이 브라우저에만 저장
        </span>
      </div>

      <div className="flex items-center gap-2">
        {shareError && (
          <p role="alert" className="text-xs text-amber-300">
            {shareError}
          </p>
        )}
        <CopyButton
          label="공유"
          icon={<LinkIcon />}
          copiedMessage="공유 링크를 복사했습니다"
          disabled={!canShare}
          onCopy={onShare}
        />
      </div>

      <Button
        variant="primary"
        data-testid="preview-button"
        aria-label="미리보기 생성"
        aria-keyshortcuts="Meta+Enter Control+Enter"
        disabled={isPreviewDisabled}
        onClick={onPreview}
      >
        <PlayIcon aria-hidden />
        {retryCountdown > 0 ? `${retryCountdown}초 후 재시도` : '미리보기'}
        <span aria-hidden className="flex gap-0.5">
          {[
            { name: 'command', KeyIcon: CommandIcon },
            { name: 'enter', KeyIcon: EnterIcon },
          ].map(({ name, KeyIcon }) => (
            <kbd
              key={name}
              className="flex size-[18px] items-center justify-center rounded border border-b-2 border-current/30 bg-current/6"
            >
              <KeyIcon className="size-3" />
            </kbd>
          ))}
        </span>
      </Button>
    </header>
  );
}
