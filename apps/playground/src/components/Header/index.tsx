import logoUrl from '@/assets/logo.svg';
import { PlayIcon } from '@/assets/icons';
import { Button } from '@/shared/ui/Button';
import { SelectBox } from '@/shared/ui/SelectBox';
import type { Example } from '@/types/zpl-preview';

interface HeaderProps {
  examples: Example[];
  exampleId: string;
  onExampleChange: (id: string) => void;
  onPreview: () => void;
  isPreviewDisabled: boolean;
  retryCountdown: number;
}

export function Header({
  examples,
  exampleId,
  onExampleChange,
  onPreview,
  isPreviewDisabled,
  retryCountdown,
}: HeaderProps) {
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

      <Button
        variant="primary"
        data-testid="preview-button"
        aria-label="미리보기 생성"
        aria-keyshortcuts="Meta+Enter Control+Enter"
        disabled={isPreviewDisabled}
        onClick={onPreview}
        className="ml-auto"
      >
        <PlayIcon aria-hidden />
        {retryCountdown > 0 ? `${retryCountdown}초 후 재시도` : '미리보기'}
        <span className="font-mono text-xs font-normal opacity-70">⌘↵</span>
      </Button>
    </header>
  );
}
