import { CopyIcon, FormatIcon } from '@/assets/icons';
import { Button } from '@/shared/ui/Button';
import { CopyButton } from '@/shared/ui/CopyButton';

interface EditorToolbarProps {
  canEdit: boolean;
  isFormatting: boolean;
  error: string | null;
  onFormat: () => void;
  onCopy: () => Promise<boolean>;
}

export function EditorToolbar({
  canEdit,
  isFormatting,
  error,
  onFormat,
  onCopy,
}: EditorToolbarProps) {
  return (
    <div className="flex h-[42px] items-center gap-1 border-b border-gray-700 bg-gray-850 px-3">
      {error && (
        <p role="alert" className="truncate text-xs text-amber-300">
          {error}
        </p>
      )}
      <Button size="sm" className="ml-auto" disabled={!canEdit || isFormatting} onClick={onFormat}>
        <FormatIcon aria-hidden />
        포맷
      </Button>
      <CopyButton
        size="sm"
        label="복사"
        icon={<CopyIcon />}
        copiedMessage="ZPL을 복사했습니다"
        disabled={!canEdit}
        onCopy={onCopy}
      />
    </div>
  );
}
