import { toDots } from '../../lib/units';
import type { LabelaryDpmm, LabelaryRotation, ZplPreviewError } from '../../model/types';

interface ZplPreviewProps {
  imageUrl: string | null;
  isPending: boolean;
  error: ZplPreviewError | null;
  retryCountdown: number;
  widthMm: number;
  heightMm: number;
  dpmm: LabelaryDpmm;
  rotation: LabelaryRotation;
  warningCount: number;
}

function PreviewContent({ imageUrl, isPending, error, retryCountdown, rotation }: ZplPreviewProps) {
  if (isPending) {
    return (
      <div
        data-testid="preview-loading"
        aria-live="polite"
        className="flex flex-col items-center gap-2 text-gray-500"
      >
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600" />
        <span className="text-sm">미리보기 생성 중...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div data-testid="preview-error" aria-live="assertive" className="p-4 text-center">
        <p className="text-sm font-bold text-gray-850">{error.message}</p>
        {retryCountdown > 0 && (
          <p data-testid="retry-countdown" className="mt-1 text-xs text-gray-600">
            {retryCountdown}초 후 재시도 가능
          </p>
        )}
      </div>
    );
  }

  if (imageUrl) {
    return (
      <div className="absolute inset-0 overflow-hidden [container-type:size]">
        <img
          data-testid="preview-image"
          src={imageUrl}
          alt="ZPL 미리보기"
          className="absolute top-1/2 left-1/2 max-w-none object-contain"
          style={{
            width: rotation % 180 ? '100cqh' : '100cqw',
            height: rotation % 180 ? '100cqw' : '100cqh',
            transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
          }}
        />
      </div>
    );
  }

  return (
    <p className="px-4 text-center text-sm text-gray-600">
      미리보기 버튼을 눌러 라벨을 생성하세요.
    </p>
  );
}

export function ZplPreview(props: ZplPreviewProps) {
  const { widthMm, heightMm, dpmm, error, rotation, warningCount } = props;
  const aspectRatio = rotation % 180 ? `${heightMm} / ${widthMm}` : `${widthMm} / ${heightMm}`;
  const [widthDots, heightDots] = [toDots(widthMm, dpmm), toDots(heightMm, dpmm)];
  const dots =
    rotation % 180 ? `${heightDots} × ${widthDots} dots` : `${widthDots} × ${heightDots} dots`;

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center-safe overflow-y-auto bg-gray-850 bg-[radial-gradient(#2b2c30_1px,transparent_1px)] bg-[length:18px_18px] px-6 py-10 *:shrink-0">
      <div className="flex h-8 w-full max-w-[500px] items-center justify-between rounded-t-[10px] rounded-b-[4px] border border-gray-700 bg-gray-750 px-3.5 font-mono text-xs text-gray-400">
        <span>
          {dpmm} dpmm · {dots}
        </span>
        {error && <span className="text-amber-300">오류</span>}
        {!error && warningCount > 0 && (
          <span className="flex items-center gap-1.5 text-amber-300">
            <span aria-hidden className="size-[7px] rounded-full bg-amber-400" />
            경고 {warningCount}
          </span>
        )}
      </div>
      <div className="h-1.5 w-full max-w-[460px] bg-gray-950" />
      <div
        className="relative flex w-full max-w-[430px] items-center justify-center bg-white shadow-[0_18px_40px_rgba(0,0,0,0.5)]"
        style={{ aspectRatio, minHeight: 120 }}
      >
        <PreviewContent {...props} />
      </div>
    </div>
  );
}
