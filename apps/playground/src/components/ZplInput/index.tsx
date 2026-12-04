interface ZplInputProps {
  zpl: string;
  onZplChange: (zpl: string) => void;
}

export function ZplInput({ zpl, onZplChange }: ZplInputProps) {
  return (
    <textarea
      data-testid="zpl-input"
      value={zpl}
      onChange={(e) => onZplChange(e.target.value)}
      placeholder="ZPL 코드를 입력하세요..."
      aria-label="ZPL 코드"
      spellCheck={false}
      className="min-h-64 w-full flex-1 resize-none bg-gray-900 px-4 py-3 font-mono text-sm leading-[22px] text-gray-200 placeholder:text-gray-500 focus:outline-none"
    />
  );
}
