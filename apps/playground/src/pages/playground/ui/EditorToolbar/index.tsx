import CopyIcon from './copy.svg?react';
import FormatIcon from './format.svg?react';
import { Button, CopyButton } from '@/shared/ui';
import { Banner } from '../Banner';

interface EditorToolbarProps {
  canEdit: boolean;
  canFormat: boolean;
  error: string | null;
  onFormat: () => void;
  onCopy: () => Promise<boolean>;
}

export function EditorToolbar({ canEdit, canFormat, error, onFormat, onCopy }: EditorToolbarProps) {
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
      </div>
      {error && <Banner tone="error">{error}</Banner>}
    </>
  );
}
