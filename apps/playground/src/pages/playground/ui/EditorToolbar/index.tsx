import CopyIcon from './copy.svg?react';
import FormatIcon from './format.svg?react';
import WaveBackIcon from './wave-back.svg?react';
import WaveIcon from './wave.svg?react';
import { Button, CopyButton } from '@/shared/ui';
import { cn } from '@/shared/lib';
import { Banner } from '../Banner';
import { ShortcutButton } from '../ShortcutButton';

interface EditorToolbarProps {
  canEdit: boolean;
  canFormat: boolean;
  canRun: boolean;
  retryCountdown: number;
  retryAfterSeconds: number;
  error: string | null;
  onFormat: () => void;
  onCopy: () => Promise<boolean>;
  onRun: () => void;
}

export function EditorToolbar({
  canEdit,
  canFormat,
  canRun,
  retryCountdown,
  retryAfterSeconds,
  error,
  onFormat,
  onCopy,
  onRun,
}: EditorToolbarProps) {
  const isCoolingDown = retryCountdown > 0;
  const filled = isCoolingDown ? 1 - retryCountdown / retryAfterSeconds : 1;

  return (
    <>
      <div className="flex h-[42px] items-center gap-1 border-b border-gray-700 bg-gray-850 px-3">
        <Button size="sm" className="ml-auto" disabled={!canFormat} onClick={onFormat}>
          <FormatIcon aria-hidden />
          포맷
        </Button>
        <CopyButton
          size="sm"
          label="복사"
          icon={<CopyIcon />}
          copiedMessage="ZPL을 복사했어요."
          disabled={!canEdit}
          onCopy={onCopy}
        />
        <ShortcutButton
          size="sm"
          aria-label={isCoolingDown ? '실행, 미리보기는 잠시 후 다시 요청할 수 있음' : '실행'}
          disabled={!canRun || isCoolingDown}
          onClick={onRun}
          className={cn(
            isCoolingDown &&
              'relative isolate overflow-hidden disabled:bg-gray-600 disabled:text-gray-850'
          )}
        >
          {/* 요청 제한 대기 시간만큼 아래에서부터 물결로 채움 */}
          {isCoolingDown && (
            <span
              aria-hidden
              className="absolute inset-x-0 -top-2 bottom-0 -z-10 text-lime-400 transition-transform duration-1000 ease-linear motion-reduce:transition-none"
              style={{ transform: `translateY(${(1 - filled) * 100}%)` }}
            >
              <span className="absolute inset-0 animate-wave-bob opacity-50 motion-reduce:animate-none [animation-delay:-0.6s] [animation-duration:2.3s]">
                <WaveBackIcon className="absolute top-0 left-0 h-full w-[200%] animate-wave-drift-reverse motion-reduce:animate-none" />
              </span>
              <span className="absolute inset-0 animate-wave-bob motion-reduce:animate-none">
                <WaveIcon className="absolute top-0 left-0 h-full w-[200%] animate-wave-drift motion-reduce:animate-none" />
              </span>
            </span>
          )}
          실행
        </ShortcutButton>
      </div>
      {error && <Banner tone="error">{error}</Banner>}
    </>
  );
}
