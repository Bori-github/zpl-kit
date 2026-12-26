import CopyIcon from './copy.svg?react';
import FormatIcon from './format.svg?react';
import { Button, CopyButton } from '@/shared/ui';
import { Banner } from '../Banner';
import { ShortcutButton } from '../ShortcutButton';

interface EditorToolbarProps {
  canEdit: boolean;
  canFormat: boolean;
  error: string | null;
  onFormat: () => void;
  onCopy: () => Promise<boolean>;
  onRun: () => void;
}

export function EditorToolbar({
  canEdit,
  canFormat,
  error,
  onFormat,
  onCopy,
  onRun,
}: EditorToolbarProps) {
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
        <ShortcutButton size="sm" aria-label="실행" disabled={!canEdit} onClick={onRun}>
          실행
        </ShortcutButton>
      </div>
      {error && <Banner tone="error">{error}</Banner>}
    </>
  );
}
