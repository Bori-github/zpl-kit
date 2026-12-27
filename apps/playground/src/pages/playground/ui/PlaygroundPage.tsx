import { useEffect, useId, useRef, useState } from 'react';
import { useLatestRef } from '@/shared/lib';
import { EditorToolbar } from './EditorToolbar';
import { Header } from './Header';
import { PreviewToolbar, type DownloadOption } from './PreviewToolbar';
import { CodePanel } from './CodePanel';
import { PanelTabs, panelId, tabId, type PanelTab } from './PanelTabs';
import { LabelNav } from './LabelNav';
import { ProblemPanel } from './ProblemPanel';
import { ZplInput } from './ZplInput';
import { MediaSettings } from './MediaSettings';
import { ZplPreview } from './ZplPreview';
import { useZplPreview } from '../model/use-zpl-preview';
import { NO_PROBLEMS, useZplConversion } from '../model/use-zpl-conversion';
import { fetchLabelaryPng } from '../api/labelary';
import { copyText } from '../lib/clipboard';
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
// 미리보기는 CSS로 회전하므로 rotation은 요청에서 제외
const toPreviewParams = ({ zpl, widthMm, heightMm, dpmm, quality }: LabelSettings, index = 0) => ({
  zpl,
  widthMm,
  heightMm,
  dpmm,
  quality,
  index,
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
        `링크가 너무 깁니다. (${url.length.toLocaleString()}자, 최대 ${SHARE_URL_MAX_LENGTH.toLocaleString()}자)`
      );
      return false;
    }
    const copyError = await copyText(url);
    setShareError(copyError);
    return !copyError;
  };

  const handleSaveLastLabelChange = (value: boolean) => {
    setSaveLastLabel(value);
    storeSaveLastLabel(value);
  };

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [isFormatting, setIsFormatting] = useState(false);
  const [editorError, setEditorError] = useState<string | null>(null);
  const [codeCopyError, setCodeCopyError] = useState<string | null>(null);

  const [labelIndex, setLabelIndex] = useState(0);
  const {
    trigger,
    schedule,
    clearPreview,
    imageUrl,
    isPending,
    error,
    retryCountdown,
    retryAfterSeconds,
    warnings,
    total,
  } = useZplPreview();
  const conversion = useZplConversion({
    zpl,
    width: toDots(widthMm, dpmm),
    height: toDots(heightMm, dpmm),
    index: labelIndex,
  });
  const generated = conversion.conversion;
  // 생성 이후 편집 시 problems의 line과 현재 문서 불일치. 편집기 표시 대상에서 제외
  const isGeneratedZpl = generated?.source.zpl === zpl;
  const editorProblems = isGeneratedZpl ? conversion.problems : NO_PROBLEMS;

  const applyLabel = (patch: Partial<LabelSettings>) => {
    setLabel((prev) => ({ ...prev, ...patch }));
    setIsSharedLabel(false);
    if ('zpl' in patch) {
      setEditorError(null);
      setShareError(null);
      setCodeCopyError(null);
      setLabelIndex(0);
      clearPreview();
    }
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
        setEditorError('포맷하는 동안 내용이 바뀌어 결과를 적용하지 않았습니다.');
        return;
      }
      handleZplChange(formatted);
    } catch (e) {
      setEditorError(
        `포맷 실패: ${(e as ZplPreviewError).message ?? '네트워크 오류가 발생했습니다.'}`
      );
    } finally {
      setIsFormatting(false);
    }
  };

  const handleCopy = async () => {
    const copyError = await copyText(zpl);
    setEditorError(copyError);
    return !copyError;
  };

  const handleRun = () => {
    if (!zpl.trim() || isPending || retryCountdown > 0) return;
    setLabelIndex(0);
    trigger(toPreviewParams(label));
    conversion.convert(0);
  };

  const handleLabelIndexChange = (index: number) => {
    setLabelIndex(index);
    schedule(toPreviewParams(label, index));
    if (generated) conversion.convert(index);
  };

  const handlePreviewOptionChange = (patch: Partial<LabelSettings>) => {
    applyLabel(patch);
    if (imageUrl !== null || isPending || error !== null)
      schedule(toPreviewParams({ ...label, ...patch }, labelIndex));
  };

  const handleQualityChange = (value: LabelaryQuality) => {
    if (value !== quality) handlePreviewOptionChange({ quality: value });
  };

  const outputId = useId();
  const [outputTab, setOutputTab] = useState<OutputTab>('preview');

  // Cmd/Ctrl+Enter: 실행
  const handleRunRef = useLatestRef(handleRun);
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        handleRunRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRunRef]);

  const codeMeta = (file: string, text: string | undefined) => {
    if (conversion.status === 'idle') return '';
    if (conversion.status === 'blocked') return `생성 불가, 문제 ${conversion.problems.length}개`;
    if (conversion.status === 'stale') return '변경됨';
    const lines = `${file}, ${text?.trimEnd().split('\n').length}줄`;
    return conversion.problems.length > 0
      ? `${lines}, 문제 ${conversion.problems.length}개`
      : lines;
  };
  // labelIndex 라벨은 코드 생성, 다른 라벨에만 문제가 있으면 탭 점을 노란색(warn)으로 표시
  const codeTone =
    conversion.status === 'done' && conversion.problems.length > 0
      ? 'warn'
      : CODE_TONE[conversion.status];
  const code = generated?.code;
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
      tone: codeTone,
    },
    {
      id: 'react',
      label: 'react-zpl',
      meta: codeMeta(CODE_FILES.react, code?.react),
      tone: codeTone,
    },
  ];
  const summary = generated?.result.ok
    ? `ZPL ${generated.source.zpl.split('\n').length}줄 → ${total > 1 ? `라벨 ${generated.source.index + 1} / ${total}, ` : ''}요소 ${generated.result.label.children.length}개`
    : '';
  const handleCodeCopy = async (text: string) => {
    const copyError = await copyText(text);
    setCodeCopyError(copyError);
    return !copyError;
  };

  const panelProps = (id: OutputTab) => ({
    role: 'tabpanel',
    id: panelId(outputId, id),
    'aria-labelledby': tabId(outputId, id),
    hidden: outputTab !== id,
    className: 'flex min-h-0 flex-1 flex-col',
  });

  const canDownload = !!zpl.trim() && !isPending && !isDownloading;

  const handleDownloadZpl = (filename: string) => {
    const blob = new Blob([zpl], { type: 'text/plain' });
    downloadBlob(blob, filename);
  };

  const handleDownloadLabelary = async (accept: LabelaryAccept, filename: string) => {
    setIsDownloading(true);
    setDownloadError(null);
    try {
      const params: FetchLabelaryPngParams = { ...toPreviewParams(label, labelIndex), rotation };
      const { blob } = await fetchLabelaryPng(params, undefined, accept);
      downloadBlob(blob, filename);
    } catch (e) {
      setDownloadError((e as ZplPreviewError).message ?? '네트워크 오류가 발생했습니다.');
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
            canRun={!!zpl.trim() && !isPending}
            retryCountdown={retryCountdown}
            retryAfterSeconds={retryAfterSeconds}
            error={editorError}
            onFormat={handleFormat}
            onCopy={handleCopy}
            onRun={handleRun}
          />
          <ZplInput
            zpl={zpl}
            onZplChange={handleZplChange}
            problems={editorProblems}
            warnings={warnings}
          />
          <ProblemPanel problems={conversion.problems} warnings={warnings} />
        </section>

        <section aria-label="출력" className="flex min-w-0 flex-col">
          <div className="flex">
            <div className="min-w-0 flex-1">
              <PanelTabs
                label="출력"
                idPrefix={outputId}
                tabs={outputTabs}
                value={outputTab}
                onChange={setOutputTab}
              />
            </div>
            <LabelNav
              index={labelIndex}
              total={total}
              disabled={retryCountdown > 0}
              onChange={handleLabelIndexChange}
            />
          </div>
          <div {...panelProps('preview')}>
            <PreviewToolbar
              rotation={rotation}
              onRotationChange={(v) => applyLabel({ rotation: v })}
              quality={quality}
              onQualityChange={handleQualityChange}
              canChangeQuality={retryCountdown === 0}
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
              canChangeSize={retryCountdown === 0}
              onWidthChange={(v) => handlePreviewOptionChange({ widthMm: v })}
              onHeightChange={(v) => handlePreviewOptionChange({ heightMm: v })}
              onDpmmChange={(v) => handlePreviewOptionChange({ dpmm: v })}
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
                onCopy={() => handleCodeCopy(code?.[id] ?? '')}
                copyError={codeCopyError}
                onSave={() => downloadBlob(new Blob([code?.[id] ?? '']), CODE_FILES[id])}
              />
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-gray-750 bg-gray-900 px-5 py-1.5 font-mono text-xs text-gray-500">
        ZPL 데이터는 미리보기 생성을 위해 Labelary(labelary.com)로 전송되며 최대 60일간 보존될 수
        있어요. 공유 링크에는 ZPL 내용이 그대로 담겨요.
      </footer>
    </div>
  );
}
