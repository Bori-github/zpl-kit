import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from '@/components/Header';
import { PreviewToolbar, type DownloadOption } from '@/components/PreviewToolbar';
import { ZplInput } from '@/components/ZplInput';
import { MediaSettings } from '@/components/MediaSettings';
import { ZplPreview } from '@/components/ZplPreview';
import { useZplPreview } from '@/hooks/use-zpl-preview';
import { fetchLabelaryPng } from '@/api/labelary';
import type {
  Example,
  FetchLabelaryPngParams,
  LabelaryAccept,
  LabelaryDpmm,
  LabelaryQuality,
  LabelaryRotation,
  ZplPreviewError,
} from '@/types/zpl-preview';
import examples from '@/data/examples.json';

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const EXAMPLES = examples as Example[];
const THROTTLE_MS = 400;

export default function App() {
  const [exampleId, setExampleId] = useState('');
  const [zpl, setZpl] = useState('');
  const [widthMm, setWidthMm] = useState(75);
  const [heightMm, setHeightMm] = useState(50);
  const [dpmm, setDpmm] = useState<LabelaryDpmm>(8);
  const [quality, setQuality] = useState<LabelaryQuality>('Grayscale');
  const [rotation, setRotation] = useState<LabelaryRotation>(0);

  const lastTriggerRef = useRef(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const qualityRefreshRef = useRef(false);

  const { trigger, clearPreview, imageUrl, isPending, error, retryCountdown } = useZplPreview();

  const handleExampleSelect = (id: string) => {
    const example = EXAMPLES.find((e) => e.id === id);
    if (!example) return;
    setExampleId(id);
    setZpl(example.zpl);
    setWidthMm(example.widthMm);
    setHeightMm(example.heightMm);
    clearPreview();
  };

  const handleZplChange = (value: string) => {
    setZpl(value);
    clearPreview();
  };

  const handlePreview = useCallback(() => {
    if (retryCountdown > 0) return;
    const now = Date.now();
    if (now - lastTriggerRef.current < THROTTLE_MS) return;
    lastTriggerRef.current = now;
    trigger({ zpl, widthMm, heightMm, dpmm, quality });
  }, [trigger, zpl, widthMm, heightMm, dpmm, quality, retryCountdown]);

  const handleMediaChange = (apply: () => void) => {
    apply();
    clearPreview();
  };

  const handleQualityChange = (value: LabelaryQuality) => {
    qualityRefreshRef.current = imageUrl !== null || isPending;
    setQuality(value);
  };

  useEffect(() => {
    if (!qualityRefreshRef.current) return;
    qualityRefreshRef.current = false;
    const timer = setTimeout(handlePreview, THROTTLE_MS);
    return () => clearTimeout(timer);
  }, [quality, handlePreview]);

  // Cmd/Ctrl+Enter
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        handlePreview();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePreview]);

  const isPreviewDisabled = isPending || retryCountdown > 0 || !zpl.trim();
  const canDownload = !!zpl.trim() && !isPending && !isDownloading;

  const handleDownloadZpl = (filename: string) => {
    const blob = new Blob([zpl], { type: 'text/plain' });
    downloadBlob(blob, filename);
  };

  const handleDownloadLabelary = async (accept: LabelaryAccept, filename: string) => {
    setIsDownloading(true);
    setDownloadError(null);
    try {
      const params: FetchLabelaryPngParams = { zpl, widthMm, heightMm, dpmm, quality, rotation };
      const blob = await fetchLabelaryPng(params, undefined, accept);
      downloadBlob(blob, filename);
    } catch (e) {
      setDownloadError((e as ZplPreviewError).message ?? '네트워크 오류가 발생했습니다');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownload = ({ accept, filename }: DownloadOption) => {
    if (accept) handleDownloadLabelary(accept, filename);
    else handleDownloadZpl(filename);
  };

  const lineCount = zpl ? zpl.split('\n').length : 0;

  return (
    <div className="flex min-h-screen flex-col bg-gray-850 text-gray-200">
      <Header
        examples={EXAMPLES}
        exampleId={exampleId}
        onExampleChange={handleExampleSelect}
        onPreview={handlePreview}
        isPreviewDisabled={isPreviewDisabled}
        retryCountdown={retryCountdown}
      />

      <main className="grid flex-1 grid-cols-1 lg:grid-cols-2">
        <section aria-label="편집기" className="flex min-w-0 flex-col border-gray-700 lg:border-r">
          <div className="flex h-[42px] items-center justify-end border-b border-gray-700 bg-gray-850 px-3">
            <span className="font-mono text-xs text-gray-500">{lineCount}줄</span>
          </div>
          <ZplInput zpl={zpl} onZplChange={handleZplChange} />
        </section>

        <section aria-label="미리보기" className="flex min-w-0 flex-col">
          <PreviewToolbar
            rotation={rotation}
            onRotationChange={setRotation}
            quality={quality}
            onQualityChange={handleQualityChange}
            canDownload={canDownload}
            onDownload={handleDownload}
            downloadError={downloadError}
          />

          <ZplPreview
            imageUrl={imageUrl}
            isPending={isPending}
            error={error}
            retryCountdown={retryCountdown}
            widthMm={widthMm}
            heightMm={heightMm}
            dpmm={dpmm}
            rotation={rotation}
          />

          <MediaSettings
            widthMm={widthMm}
            heightMm={heightMm}
            dpmm={dpmm}
            onWidthChange={(v) => handleMediaChange(() => setWidthMm(v))}
            onHeightChange={(v) => handleMediaChange(() => setHeightMm(v))}
            onDpmmChange={(v) => handleMediaChange(() => setDpmm(v))}
          />
        </section>
      </main>

      <footer className="border-t border-gray-750 bg-gray-900 px-5 py-1.5 font-mono text-xs text-gray-500">
        ZPL 데이터는 미리보기 생성을 위해 Labelary(labelary.com)로 전송되며 최대 60일간 보존될 수
        있습니다.
      </footer>
    </div>
  );
}
