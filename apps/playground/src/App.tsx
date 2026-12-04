import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from '@/components/Header';
import { DownloadIcon } from '@/assets/icons';
import { ZplInput } from '@/components/ZplInput';
import { Button } from '@/shared/ui/Button';
import { MediaSettings } from '@/components/MediaSettings';
import { ZplPreview } from '@/components/ZplPreview';
import { useZplPreview } from '@/hooks/use-zpl-preview';
import { fetchLabelaryPng } from '@/api/labelary';
import type {
  Example,
  FetchLabelaryPngParams,
  LabelaryAccept,
  LabelaryDpmm,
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

  const lastTriggerRef = useRef(0);
  const [isDownloading, setIsDownloading] = useState(false);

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
    const now = Date.now();
    if (now - lastTriggerRef.current < THROTTLE_MS) return;
    lastTriggerRef.current = now;
    trigger({ zpl, widthMm, heightMm, dpmm });
  }, [trigger, zpl, widthMm, heightMm, dpmm]);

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

  const handleDownloadZpl = () => {
    const blob = new Blob([zpl], { type: 'text/plain' });
    downloadBlob(blob, 'label.zpl');
  };

  const handleDownloadLabelary = async (accept: LabelaryAccept, filename: string) => {
    setIsDownloading(true);
    try {
      const params: FetchLabelaryPngParams = { zpl, widthMm, heightMm, dpmm };
      const blob = await fetchLabelaryPng(params, undefined, accept);
      downloadBlob(blob, filename);
    } catch {
      // silent — preview error UI handles feedback
    } finally {
      setIsDownloading(false);
    }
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
          <div className="flex h-[42px] items-center justify-end gap-1 border-b border-gray-700 bg-gray-850 px-4">
            <DownloadIcon aria-hidden className="mr-1 text-gray-400" />
            <Button
              size="sm"
              disabled={!canDownload}
              onClick={() => handleDownloadLabelary('image/png', 'label.png')}
              aria-label="PNG 저장"
              className="font-mono text-xs"
            >
              PNG
            </Button>
            <Button
              size="sm"
              disabled={!canDownload}
              onClick={() => handleDownloadLabelary('application/pdf', 'label.pdf')}
              aria-label="PDF 저장"
              className="font-mono text-xs"
            >
              PDF
            </Button>
            <Button
              size="sm"
              disabled={!canDownload}
              onClick={handleDownloadZpl}
              aria-label="ZPL 저장"
              className="font-mono text-xs"
            >
              ZPL
            </Button>
          </div>

          <ZplPreview
            imageUrl={imageUrl}
            isPending={isPending}
            error={error}
            retryCountdown={retryCountdown}
            widthMm={widthMm}
            heightMm={heightMm}
            dpmm={dpmm}
          />

          <MediaSettings
            widthMm={widthMm}
            heightMm={heightMm}
            dpmm={dpmm}
            onWidthChange={setWidthMm}
            onHeightChange={setHeightMm}
            onDpmmChange={setDpmm}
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
