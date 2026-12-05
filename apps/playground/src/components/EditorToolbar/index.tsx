import { Button } from '@/shared/ui/Button';

interface EditorToolbarProps {
  canEdit: boolean;
  isFormatting: boolean;
  isCopied: boolean;
  error: string | null;
  onFormat: () => void;
  onCopy: () => void;
}

export function EditorToolbar({
  canEdit,
  isFormatting,
  isCopied,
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
        포맷
      </Button>
      <Button size="sm" disabled={!canEdit} onClick={onCopy}>
        {isCopied ? '복사됨' : '복사'}
      </Button>
    </div>
  );
}
