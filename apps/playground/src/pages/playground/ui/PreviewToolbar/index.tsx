import DownloadIcon from './download.svg?react';
import { Button, SegmentedControl } from '@/shared/ui';
import type { LabelaryAccept, LabelaryQuality, LabelaryRotation } from '../../model/types';

export interface DownloadOption {
  label: string;
  filename: string;
  accept: LabelaryAccept | null;
}

const ROTATION_OPTIONS: { value: LabelaryRotation; label: string }[] = [
  { value: 0, label: '0°' },
  { value: 90, label: '90°' },
  { value: 180, label: '180°' },
  { value: 270, label: '270°' },
];

const QUALITY_OPTIONS: { value: LabelaryQuality; label: string }[] = [
  { value: 'Grayscale', label: 'Grayscale' },
  { value: 'Bitonal', label: 'Bitonal' },
];

const DOWNLOADS: DownloadOption[] = [
  { label: 'PNG', filename: 'label.png', accept: 'image/png' },
  { label: 'PDF', filename: 'label.pdf', accept: 'application/pdf' },
  { label: 'ZPL', filename: 'label.zpl', accept: null },
];

interface PreviewToolbarProps {
  rotation: LabelaryRotation;
  onRotationChange: (rotation: LabelaryRotation) => void;
  quality: LabelaryQuality;
  onQualityChange: (quality: LabelaryQuality) => void;
  canChangeQuality: boolean;
  canDownload: boolean;
  onDownload: (option: DownloadOption) => void;
  downloadError: string | null;
}

export function PreviewToolbar({
  rotation,
  onRotationChange,
  quality,
  onQualityChange,
  canChangeQuality,
  canDownload,
  onDownload,
  downloadError,
}: PreviewToolbarProps) {
  return (
    <div className="flex min-h-[42px] flex-wrap items-center gap-2.5 border-b border-gray-700 bg-gray-850 px-4 py-1.5">
      <SegmentedControl
        label="회전"
        options={ROTATION_OPTIONS}
        value={rotation}
        onChange={onRotationChange}
        className="font-mono"
      />
      <SegmentedControl
        label="인쇄 품질"
        options={QUALITY_OPTIONS}
        value={quality}
        disabled={!canChangeQuality}
        onChange={onQualityChange}
      />
      <div role="group" aria-label="다운로드" className="ml-auto flex items-center gap-1">
        <DownloadIcon aria-hidden className="mr-1 text-gray-400" />
        {DOWNLOADS.map((option) => (
          <Button
            key={option.label}
            size="sm"
            disabled={!canDownload}
            onClick={() => onDownload(option)}
            aria-label={`${option.label} 저장`}
            className="font-mono text-xs"
          >
            {option.label}
          </Button>
        ))}
      </div>
      {downloadError && (
        <p role="alert" className="w-full text-right text-xs text-amber-300">
          다운로드 실패: {downloadError}
        </p>
      )}
    </div>
  );
}
