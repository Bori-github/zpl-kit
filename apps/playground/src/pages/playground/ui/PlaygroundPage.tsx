import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EditorToolbar } from './EditorToolbar';
import { Header } from './Header';
import { PreviewToolbar, type DownloadOption } from './PreviewToolbar';
import { ProblemPanel } from './ProblemPanel';
import { ZplInput } from './ZplInput';
import { MediaSettings } from './MediaSettings';
import { ZplPreview } from './ZplPreview';
import { useZplPreview } from '../model/use-zpl-preview';
import { fetchLabelaryPng } from '../api/labelary';
import {
  DEFAULT_LABEL,
  loadLastLabel,
  loadSaveLastLabel,
  storeLastLabel,
  sanitizeLabel,
  storeSaveLastLabel,
  type LastLabel,
} from '../model/last-label';
import {
  buildShareUrl,
  clearSharedLabel,
  readSharedLabel,
  SHARE_URL_MAX_LENGTH,
} from '../model/share-link';
import type {
  Example,
  FetchLabelaryPngParams,
  LabelaryAccept,
  LabelaryQuality,
  ZplPreviewError,
} from '../model/types';
import examples from '../config/examples.json';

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
const PREVIEW_RESET_FIELDS: (keyof LastLabel)[] = ['zpl', 'widthMm', 'heightMm', 'dpmm'];

// 미리보기는 CSS로 회전하므로 rotation은 요청에서 제외
const toPreviewParams = ({ zpl, widthMm, heightMm, dpmm, quality }: LastLabel) => ({
  zpl,
  widthMm,
  heightMm,
  dpmm,
  quality,
});

export function PlaygroundPage() {
  const [exampleId, setExampleId] = useState('');
  const [saveLastLabel, setSaveLastLabel] = useState(loadSaveLastLabel);
  // 공유 링크로 연 라벨은 수정하기 전까지 저장하지 않아 기존 마지막 라벨을 보존
  const [isSharedLabel, setIsSharedLabel] = useState(() => readSharedLabel() !== null);
  const [label, setLabel] = useState<LastLabel>(() => ({
    ...DEFAULT_LABEL,
    ...(readSharedLabel() ?? (saveLastLabel ? loadLastLabel() : {})),
  }));
  const { zpl, widthMm, heightMm, dpmm, unit, quality, rotation } = label;
  const sharedPreviewRef = useRef(isSharedLabel && zpl.trim() ? toPreviewParams(label) : null);

  useEffect(() => {
    if (!saveLastLabel || isSharedLabel) return;
    const store = () => storeLastLabel(label);
    const timer = setTimeout(store, STORE_DELAY_MS);
    window.addEventListener('pagehide', store);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pagehide', store);
    };
  }, [saveLastLabel, isSharedLabel, label]);

  const [shareError, setShareError] = useState<string | null>(null);

  const handleShare = async () => {
    const url = buildShareUrl(label);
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
  const [isFormatting, setIsFormatting] = useState(false);
  const [editorError, setEditorError] = useState<string | null>(null);

  const { trigger, schedule, clearPreview, imageUrl, isPending, error, retryCountdown, warnings } =
    useZplPreview();

  const clearZplErrors = () => {
    setEditorError(null);
    setShareError(null);
  };

  const applyLabel = (patch: Partial<LastLabel>) => {
    setLabel((prev) => ({ ...prev, ...patch }));
    setIsSharedLabel(false);
    if ('zpl' in patch) clearZplErrors();
    if (PREVIEW_RESET_FIELDS.some((key) => key in patch)) clearPreview();
  };

  const scheduleAutoPreview = (next: LastLabel) => {
    if (next.zpl.trim()) schedule(toPreviewParams(next));
  };

  const handleSharedLabel = (shared: Partial<LastLabel>) => {
    const next = { ...DEFAULT_LABEL, ...shared };
    setExampleId('');
    clearZplErrors();
    setLabel(next);
    setIsSharedLabel(true);
    clearPreview();
    scheduleAutoPreview(next);
  };
  const handleSharedLabelRef = useRef(handleSharedLabel);
  useLayoutEffect(() => {
    handleSharedLabelRef.current = handleSharedLabel;
  });

  useEffect(() => {
    clearSharedLabel();
    if (sharedPreviewRef.current) schedule(sharedPreviewRef.current);
    const onHashChange = () => {
      const shared = readSharedLabel();
      clearSharedLabel();
      if (shared) handleSharedLabelRef.current(shared);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [schedule]);

  const handleExampleSelect = (id: string) => {
    const example = EXAMPLES.find((e) => e.id === id);
    if (!example) return;
    const patch = sanitizeLabel(example);
    setExampleId(id);
    applyLabel(patch);
    scheduleAutoPreview({ ...label, ...patch });
  };

  const handleZplChange = (value: string) => {
    applyLabel({ zpl: value });
  };

  const zplRef = useRef(zpl);
  useLayoutEffect(() => {
    zplRef.current = zpl;
  }, [zpl]);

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
    trigger(toPreviewParams(label));
  }, [trigger, label, retryCountdown]);

  const handleQualityChange = (value: LabelaryQuality) => {
    if (value === quality) return;
    applyLabel({ quality: value });
    if (imageUrl !== null || isPending) scheduleAutoPreview({ ...label, quality: value });
  };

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
            onRotationChange={(v) => applyLabel({ rotation: v })}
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
            onWidthChange={(v) => applyLabel({ widthMm: v })}
            onHeightChange={(v) => applyLabel({ heightMm: v })}
            onDpmmChange={(v) => applyLabel({ dpmm: v })}
            onUnitChange={(v) => applyLabel({ unit: v })}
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
