import { Button } from '@/shared/ui/Button';

interface EditorToolbarProps {
  canEdit: boolean;
  isFormatting: boolean;
  error: string | null;
  onFormat: () => void;
}

export function EditorToolbar({ canEdit, isFormatting, error, onFormat }: EditorToolbarProps) {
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
    </div>
  );
}
