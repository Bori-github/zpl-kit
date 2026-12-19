import CopyIcon from '../EditorToolbar/copy.svg?react';
import DownloadIcon from '../PreviewToolbar/download.svg?react';
import { CodeView } from '../CodeView';
import { ShortcutButton } from '../ShortcutButton';
import { Button, CopyButton } from '@/shared/ui';
import { cn } from '@/shared/lib';
import type { ConversionStatus } from '../../model/use-zpl-conversion';

interface CodePanelProps {
  fileName: string;
  code: string | undefined;
  status: ConversionStatus;
  summary: string;
  canConvert: boolean;
  onConvert: () => void;
  onCopy: () => Promise<boolean>;
  copyError: string | null;
  onSave: () => void;
}

export function CodePanel(props: CodePanelProps) {
  const { fileName, code, status, summary, canConvert, onConvert } = props;
  const message =
    status === 'blocked'
      ? {
          title: '코드를 생성할 수 없어요',
          body: '문제를 수정한 뒤 다시 시도해 주세요.',
        }
      : {
          title: 'ZPL을 코드로 만들어 보세요',
          body: 'ZPL을 zpl-core 및 react-zpl 코드로 생성해요.',
        };

  return (
    <>
      <div className="flex min-h-[42px] flex-wrap items-center gap-2 border-b border-gray-700 bg-gray-850 px-4 py-1.5">
        <span className="font-mono text-xs text-gray-400">{fileName}</span>
        <div className="ml-auto flex items-center gap-2">
          <CopyButton
            label="복사"
            icon={<CopyIcon />}
            copiedMessage={`${fileName} 코드를 복사했습니다`}
            disabled={!code}
            onCopy={props.onCopy}
          />
          <Button disabled={!code} onClick={props.onSave}>
            <DownloadIcon aria-hidden />
            파일로 저장
          </Button>
          <ShortcutButton disabled={!canConvert} onClick={onConvert}>
            코드 생성
          </ShortcutButton>
        </div>
      </div>
      {props.copyError && (
        <p
          role="alert"
          className="flex items-center gap-2.5 border-b border-gray-700 bg-red-500/10 px-4 py-2 text-xs text-red-300 transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] starting:-translate-y-2 starting:opacity-0 motion-reduce:transition-none"
        >
          <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-red-500" />
          {props.copyError}
        </p>
      )}
      {status === 'stale' && (
        <p
          role="status"
          className="flex items-center gap-2.5 border-b border-gray-700 bg-amber-400/10 px-4 py-2 text-xs text-amber-300 transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] starting:-translate-y-2 starting:opacity-0 motion-reduce:transition-none"
        >
          <span aria-hidden className="relative flex size-1.5 shrink-0">
            <span className="absolute size-full animate-ping rounded-full bg-amber-400 [animation-iteration-count:2] motion-reduce:animate-none" />
            <span className="relative size-1.5 rounded-full bg-amber-400" />
          </span>
          ZPL이 변경되었어요. 최신 내용을 반영하려면 코드를 다시 생성해 주세요.
        </p>
      )}
      {code ? (
        <div
          className={cn(
            'flex min-h-0 flex-1 flex-col transition-opacity duration-300 motion-reduce:transition-none',
            status === 'stale' && 'opacity-50'
          )}
        >
          <CodeView code={code} label={`${fileName} 코드`} />
          <p className="border-t border-gray-700 px-4 py-1.5 font-mono text-xs text-gray-500">
            {summary}
          </p>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-8 text-center">
          <p className="text-sm text-gray-200">{message.title}</p>
          <p className="max-w-md text-xs text-gray-500">{message.body}</p>
        </div>
      )}
    </>
  );
}
