import { useCallback, useEffect, useRef, useState } from 'react';
import { EditorToolbar } from '@/widgets/EditorToolbar';
import { Header } from '@/widgets/Header';
import { PreviewToolbar, type DownloadOption } from '@/widgets/PreviewToolbar';
import { ProblemPanel } from '@/widgets/ProblemPanel';
import { ZplInput } from '@/widgets/ZplInput';
import { MediaSettings } from '@/widgets/MediaSettings';
import type { LengthUnit } from '@/shared/lib/units';
import { ZplPreview } from '@/widgets/ZplPreview';
import { useZplPreview } from '@/features/zpl-preview/use-zpl-preview';
import { fetchLabelaryPng } from '@/entities/label/labelary';
import {
  loadLastLabel,
  loadSaveLastLabel,
  storeLastLabel,
  storeSaveLastLabel,
  type LastLabel,
} from '@/entities/label/last-label';
import {
  buildShareUrl,
  clearSharedLabel,
  readSharedLabel,
  SHARE_URL_MAX_LENGTH,
} from '@/entities/label/share-link';
import type {
  Example,
  FetchLabelaryPngParams,
  LabelaryAccept,
  LabelaryDpmm,
  LabelaryQuality,
  LabelaryRotation,
  ZplPreviewError,
} from '@/entities/label/types';
import examples from '@/entities/label/examples.json';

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
const STORE_DELAY_MS = 300;

export default function App() {
  const [exampleId, setExampleId] = useState('');
  const [saveLastLabel, setSaveLastLabel] = useState(loadSaveLastLabel);
  const [initial] = useState(() => readSharedLabel() ?? (saveLastLabel ? loadLastLabel() : {}));
  const [zpl, setZpl] = useState(initial.zpl ?? '');
  const [widthMm, setWidthMm] = useState(initial.widthMm ?? 75);
  const [heightMm, setHeightMm] = useState(initial.heightMm ?? 50);
  const [dpmm, setDpmm] = useState<LabelaryDpmm>(initial.dpmm ?? 8);
  const [unit, setUnit] = useState<LengthUnit>(initial.unit ?? 'mm');
  const [quality, setQuality] = useState<LabelaryQuality>(initial.quality ?? 'Grayscale');
  const [rotation, setRotation] = useState<LabelaryRotation>(initial.rotation ?? 0);

  useEffect(() => {
    if (!saveLastLabel) return;
    const timer = setTimeout(
      () => storeLastLabel({ zpl, widthMm, heightMm, dpmm, unit, quality, rotation }),
      STORE_DELAY_MS
    );
    return () => clearTimeout(timer);
  }, [saveLastLabel, zpl, widthMm, heightMm, dpmm, unit, quality, rotation]);

  const [shareError, setShareError] = useState<string | null>(null);

  const handleShare = async () => {
    const url = buildShareUrl({ zpl, widthMm, heightMm, dpmm, unit, quality, rotation });
    if (url.length > SHARE_URL_MAX_LENGTH) {
      setShareError(
        `링크가 너무 깁니다 (${url.length.toLocaleString()}자, 최대 ${SHARE_URL_MAX_LENGTH.toLocaleString()}자)`
      );
      return false;
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareError(null);
      return true;
    } catch {
      setShareError('복사 실패: 브라우저가 클립보드 접근을 허용하지 않습니다');
      return false;
    }
  };

  const handleSaveLastLabelChange = (value: boolean) => {
    setSaveLastLabel(value);
    storeSaveLastLabel(value);
  };

  const lastTriggerRef = useRef(0);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const qualityRefreshRef = useRef(false);
  const [isFormatting, setIsFormatting] = useState(false);
  const [editorError, setEditorError] = useState<string | null>(null);

  const { trigger, clearPreview, imageUrl, isPending, error, retryCountdown, warnings } =
    useZplPreview();

  const applyLabel = useCallback(
    (label: Partial<LastLabel>) => {
      if (label.zpl !== undefined) setZpl(label.zpl);
      if (label.widthMm !== undefined) setWidthMm(label.widthMm);
      if (label.heightMm !== undefined) setHeightMm(label.heightMm);
      if (label.dpmm !== undefined) setDpmm(label.dpmm);
      if (label.unit !== undefined) setUnit(label.unit);
      if (label.quality !== undefined) setQuality(label.quality);
      if (label.rotation !== undefined) setRotation(label.rotation);
      clearPreview();
    },
    [clearPreview]
  );

  useEffect(() => {
    clearSharedLabel();
    const onHashChange = () => {
      const shared = readSharedLabel();
      if (!shared) return;
      clearSharedLabel();
      setExampleId('');
      applyLabel(shared);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [applyLabel]);

  const handleExampleSelect = (id: string) => {
    const example = EXAMPLES.find((e) => e.id === id);
    if (!example) return;
    setExampleId(id);
    applyLabel(example);
  };

  const handleZplChange = (value: string) => {
    setZpl(value);
    setEditorError(null);
    setShareError(null);
    clearPreview();
  };

  const zplRef = useRef(zpl);
  zplRef.current = zpl;

  const handleFormat = async () => {
    setIsFormatting(true);
    setEditorError(null);
    try {
      const { blob } = await fetchLabelaryPng(
        { zpl, widthMm, heightMm, dpmm, format: true },
        undefined,
        'application/zpl'
      );
      const formatted = (await blob.text()).trimEnd();
      if (zplRef.current !== zpl) {
        setEditorError('포맷하는 동안 내용이 바뀌어 결과를 적용하지 않았습니다');
        return;
      }
      handleZplChange(formatted);
    } catch (e) {
      setEditorError(
        `포맷 실패: ${(e as ZplPreviewError).message ?? '네트워크 오류가 발생했습니다'}`
      );
    } finally {
      setIsFormatting(false);
    }
  };

  const handleCopy = async () => {
    setEditorError(null);
    try {
      await navigator.clipboard.writeText(zpl);
      return true;
    } catch {
      setEditorError('복사 실패: 브라우저가 클립보드 접근을 허용하지 않습니다');
      return false;
    }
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
      const { blob } = await fetchLabelaryPng(params, undefined, accept);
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

  return (
    <div className="flex min-h-screen flex-col bg-gray-850 text-gray-200">
      <Header
        examples={EXAMPLES}
        exampleId={exampleId}
        onExampleChange={handleExampleSelect}
        onPreview={handlePreview}
        isPreviewDisabled={isPreviewDisabled}
        retryCountdown={retryCountdown}
        saveLastLabel={saveLastLabel}
        onSaveLastLabelChange={handleSaveLastLabelChange}
        canShare={!!zpl.trim()}
        shareError={shareError}
        onShare={handleShare}
      />

      <main className="grid flex-1 grid-cols-1 lg:grid-cols-2">
        <section aria-label="편집기" className="flex min-w-0 flex-col border-gray-700 lg:border-r">
          <EditorToolbar
            canEdit={!!zpl.trim()}
            canFormat={!!zpl.trim() && !isFormatting && retryCountdown === 0}
            error={editorError}
            onFormat={handleFormat}
            onCopy={handleCopy}
          />
          <ZplInput zpl={zpl} onZplChange={handleZplChange} warnings={warnings} />
          <ProblemPanel warnings={warnings} />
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
            warningCount={warnings.length}
          />

          <MediaSettings
            widthMm={widthMm}
            heightMm={heightMm}
            dpmm={dpmm}
            unit={unit}
            onWidthChange={(v) => handleMediaChange(() => setWidthMm(v))}
            onHeightChange={(v) => handleMediaChange(() => setHeightMm(v))}
            onDpmmChange={(v) => handleMediaChange(() => setDpmm(v))}
            onUnitChange={setUnit}
          />
        </section>
      </main>

      <footer className="border-t border-gray-750 bg-gray-900 px-5 py-1.5 font-mono text-xs text-gray-500">
        ZPL 데이터는 미리보기 생성을 위해 Labelary(labelary.com)로 전송되며 최대 60일간 보존될 수
        있습니다. 공유 링크에는 ZPL 내용이 그대로 담깁니다.
      </footer>
    </div>
  );
}
