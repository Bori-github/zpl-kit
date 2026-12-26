export type LabelaryDpmm = 6 | 8 | 12 | 24;

export type LabelaryAccept = 'image/png' | 'application/pdf' | 'application/zpl';

export type LabelaryRotation = 0 | 90 | 180 | 270;

export type LabelaryQuality = 'Grayscale' | 'Bitonal';

export interface FetchLabelaryPngParams {
  zpl: string;
  widthMm: number;
  heightMm: number;
  dpmm: LabelaryDpmm;
  quality?: LabelaryQuality;
  rotation?: LabelaryRotation;
  lint?: boolean;
  format?: boolean;
  index?: number;
}

export interface ZplWarning {
  byteOffset: number;
  line: number;
  command: string;
  message: string;
}

export interface LabelaryResult {
  blob: Blob;
  warnings: ZplWarning[];
  total: number;
}

export type ZplPreviewError =
  | { code: 'RATE_LIMIT'; message: string; retryAfterSeconds: number }
  | { code: 'INDEX_OUT_OF_RANGE'; message: string; total: number }
  | { code: 'BAD_REQUEST' | 'NETWORK' | 'TIMEOUT' | 'EMPTY_ZPL'; message: string };

export interface Example {
  id: string;
  label: string;
  zpl: string;
  widthMm: number;
  heightMm: number;
  dpmm: LabelaryDpmm;
}
