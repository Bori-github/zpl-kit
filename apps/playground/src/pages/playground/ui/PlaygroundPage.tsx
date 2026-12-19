import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLatestRef } from '@/shared/lib';
import { EditorToolbar } from './EditorToolbar';
import { Header } from './Header';
import { PreviewToolbar, type DownloadOption } from './PreviewToolbar';
import { CodePanel } from './CodePanel';
import { PanelTabs, panelId, tabId, type PanelTab } from './PanelTabs';
import { ProblemPanel } from './ProblemPanel';
import { ZplInput } from './ZplInput';
import { MediaSettings } from './MediaSettings';
import { ZplPreview } from './ZplPreview';
import { useZplPreview } from '../model/use-zpl-preview';
import { useZplConversion } from '../model/use-zpl-conversion';
import { fetchLabelaryPng } from '../api/labelary';
import { downloadBlob } from '../lib/download';
import { toDots } from '../lib/units';
import { sanitizeLabel, withDefaults, type LabelSettings } from '../model/label-settings';
import {
  loadLastLabel,
  loadSaveLastLabel,
  storeLastLabel,
  storeSaveLastLabel,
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

const EXAMPLES = examples as Example[];

type OutputTab = 'preview' | 'core' | 'react';
const CODE_TONE = { idle: 'idle', blocked: 'error', stale: 'warn', done: 'ok' } as const;
const CODE_FILES = { core: 'label.ts', react: 'label.tsx' } as const;
const STORE_DELAY_MS = 300;
const PREVIEW_RESET_FIELDS: (keyof LabelSettings)[] = ['zpl', 'widthMm', 'heightMm', 'dpmm'];

// 미리보기는 CSS로 회전하므로 rotation은 요청에서 제외
const toPreviewParams = ({ zpl, widthMm, heightMm, dpmm, quality }: LabelSettings) => ({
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
  const [label, setLabel] = useState<LabelSettings>(() =>
    withDefaults(readSharedLabel() ?? (saveLastLabel ? loadLastLabel() : {}))
  );
  const { zpl, widthMm, heightMm, dpmm, unit, quality, rotation } = label;
  const sharedPreviewRef = useRef(isSharedLabel ? toPreviewParams(label) : null);

  useEffect(() => {
    if (!saveLastLabel || isSharedLabel) return;
    let stored = false;
    const store = () => {
      if (stored) return;
      stored = true;
      storeLastLabel(label);
    };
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

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [isFormatting, setIsFormatting] = useState(false);
  const [editorError, setEditorError] = useState<string | null>(null);

  const { trigger, schedule, clearPreview, imageUrl, isPending, error, retryCountdown, warnings } =
    useZplPreview();
  const conversion = useZplConversion({
    zpl,
    width: toDots(widthMm, dpmm),
    height: toDots(heightMm, dpmm),
  });
  // 생성 이후 편집 시 problems의 line과 현재 문서 불일치. 편집기 표시 대상에서 제외
  const isGeneratedZpl = conversion.conversion?.source.zpl === zpl;
  const editorProblems = useMemo(
    () => (isGeneratedZpl ? [...conversion.problems, ...warnings] : warnings),
    [isGeneratedZpl, conversion.problems, warnings]
  );

  const applyLabel = (patch: Partial<LabelSettings>) => {
    setLabel((prev) => ({ ...prev, ...patch }));
    setIsSharedLabel(false);
    if ('zpl' in patch) {
      setEditorError(null);
      setShareError(null);
    }
    if (PREVIEW_RESET_FIELDS.some((key) => key in patch)) clearPreview();
  };

  const handleSharedLabel = (shared: Partial<LabelSettings>) => {
    const next = withDefaults(shared);
    setExampleId('');
    conversion.reset();
    applyLabel(next);
    setIsSharedLabel(true);
    schedule(toPreviewParams(next));
  };
  const handleSharedLabelRef = useLatestRef(handleSharedLabel);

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
  }, [schedule, handleSharedLabelRef]);

  const handleExampleSelect = (id: string) => {
    const example = EXAMPLES.find((e) => e.id === id);
    if (!example) return;
    const patch = sanitizeLabel(example);
    setExampleId(id);
    conversion.reset();
    applyLabel(patch);
    schedule(toPreviewParams({ ...label, ...patch }));
  };

  const handleZplChange = (value: string) => {
    applyLabel({ zpl: value });
  };

  const zplRef = useLatestRef(zpl);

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

  const handlePreview = () => trigger(toPreviewParams(label));

  const handleQualityChange = (value: LabelaryQuality) => {
    if (value === quality) return;
    applyLabel({ quality: value });
    if (imageUrl !== null || isPending) schedule(toPreviewParams({ ...label, quality: value }));
  };

  const outputId = useId();
  const [outputTab, setOutputTab] = useState<OutputTab>('preview');
  const handleShortcut = () => {
    if (outputTab === 'preview') handlePreview();
    else if (zpl.trim()) conversion.convert();
  };

  // Cmd/Ctrl+Enter: 보고 있는 탭의 동작
  const handleShortcutRef = useLatestRef(handleShortcut);
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        handleShortcutRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleShortcutRef]);

  const codeMeta = (file: string, code: string | undefined) => {
    if (conversion.status === 'idle') return '';
    if (conversion.status === 'blocked') return `생성 불가, 문제 ${conversion.problems.length}개`;
    if (conversion.status === 'stale') return '변경됨';
    return `${file}, ${code?.trimEnd().split('\n').length}줄`;
  };
  const { code } = conversion.conversion ?? {};
  const outputTabs: PanelTab<OutputTab>[] = [
    {
      id: 'preview',
      label: '미리보기',
      meta: `${widthMm} × ${heightMm} mm, ${dpmm} dpmm`,
      tone: error ? 'warn' : imageUrl ? 'ok' : 'idle',
    },
    {
      id: 'core',
      label: 'zpl-core',
      meta: codeMeta(CODE_FILES.core, code?.core),
      tone: CODE_TONE[conversion.status],
    },
    {
      id: 'react',
      label: 'react-zpl',
      meta: codeMeta(CODE_FILES.react, code?.react),
      tone: CODE_TONE[conversion.status],
    },
  ];
  const converted = conversion.conversion;
  const summary = converted?.result.ok
    ? `ZPL ${converted.source.zpl.split('\n').length}줄 → 요소 ${converted.result.label.children.length}개`
    : '';
  const handleCodeCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  };

  const panelProps = (id: OutputTab) => ({
    role: 'tabpanel',
    id: panelId(outputId, id),
    'aria-labelledby': tabId(outputId, id),
    hidden: outputTab !== id,
    className: 'flex min-h-0 flex-1 flex-col',
  });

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
      const params: FetchLabelaryPngParams = { ...toPreviewParams(label), rotation };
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
    <div className="flex min-h-screen flex-col bg-gray-850 text-gray-200 lg:h-screen lg:min-h-144">
      <Header
        examples={EXAMPLES}
        exampleId={exampleId}
        onExampleChange={handleExampleSelect}
        saveLastLabel={saveLastLabel}
        onSaveLastLabelChange={handleSaveLastLabelChange}
        canShare={!!zpl.trim()}
        shareError={shareError}
        onShare={handleShare}
      />

      <main className="grid flex-1 grid-cols-1 lg:min-h-0 lg:grid-cols-2 lg:grid-rows-[minmax(0,1fr)]">
        <section aria-label="편집기" className="flex min-w-0 flex-col border-gray-700 lg:border-r">
          <EditorToolbar
            canEdit={!!zpl.trim()}
            canFormat={!!zpl.trim() && !isFormatting && retryCountdown === 0}
            error={editorError}
            onFormat={handleFormat}
            onCopy={handleCopy}
          />
          <ZplInput zpl={zpl} onZplChange={handleZplChange} problems={editorProblems} />
          <ProblemPanel problems={conversion.problems} warnings={warnings} />
        </section>

        <section aria-label="출력" className="flex min-w-0 flex-col">
          <PanelTabs
            label="출력"
            idPrefix={outputId}
            tabs={outputTabs}
            value={outputTab}
            onChange={setOutputTab}
          />
          <div {...panelProps('preview')}>
            <PreviewToolbar
              rotation={rotation}
              onRotationChange={(v) => applyLabel({ rotation: v })}
              quality={quality}
              onQualityChange={handleQualityChange}
              canDownload={canDownload}
              onDownload={handleDownload}
              downloadError={downloadError}
              onPreview={handlePreview}
              isPreviewDisabled={isPreviewDisabled}
              retryCountdown={retryCountdown}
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
          </div>
          {(['core', 'react'] as const).map((id) => (
            <div key={id} {...panelProps(id)}>
              <CodePanel
                fileName={CODE_FILES[id]}
                code={code?.[id]}
                status={conversion.status}
                summary={summary}
                canConvert={!!zpl.trim()}
                onConvert={conversion.convert}
                onCopy={() => handleCodeCopy(code?.[id] ?? '')}
                onSave={() => downloadBlob(new Blob([code?.[id] ?? '']), CODE_FILES[id])}
              />
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-gray-750 bg-gray-900 px-5 py-1.5 font-mono text-xs text-gray-500">
        ZPL 데이터는 미리보기 생성을 위해 Labelary(labelary.com)로 전송되며 최대 60일간 보존될 수
        있습니다. 공유 링크에는 ZPL 내용이 그대로 담깁니다. 코드 생성은 브라우저 안에서만
        실행됩니다.
      </footer>
    </div>
  );
}
