import axios, { isAxiosError, isCancel } from 'axios';

import { fromMm } from '../lib/units';
import { parseZplWarnings } from '../lib/zpl-warnings';
import type {
  FetchLabelaryPngParams,
  LabelaryAccept,
  LabelaryDpmm,
  LabelaryResult,
  ZplPreviewError,
} from '../model/types';

export const LABEL_MIN_MM = 1;
export const LABEL_MAX_MM = 381;
export const DPMM_VALUES: readonly LabelaryDpmm[] = [6, 8, 12, 24];

const NETWORK_ERROR: ZplPreviewError = {
  code: 'NETWORK',
  message: '네트워크 오류가 발생했습니다.',
};

const labelaryClient = axios.create({
  baseURL: 'https://api.labelary.com/v1/printers',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  responseType: 'blob',
  timeout: 5000,
});

export const isValidSizeMm = (v: unknown): v is number =>
  typeof v === 'number' && v >= LABEL_MIN_MM && v <= LABEL_MAX_MM;

export function isValidDpmm(value: unknown): value is LabelaryDpmm {
  return DPMM_VALUES.includes(value as LabelaryDpmm);
}

export function parseRetryAfterSeconds(header: string | null): number {
  const raw = header ? parseInt(header, 10) : NaN;
  return Math.min(300, Math.max(2, isNaN(raw) || raw < 0 ? 2 : raw));
}

// PNG: 라벨 번호 필수. 번호 생략 시 404
// PDF: 라벨 번호 생략 시 전체 라벨을 페이지별로 반환
export function labelaryPath(
  { widthMm, heightMm, dpmm, format, index = 0 }: FetchLabelaryPngParams,
  accept: LabelaryAccept
): string {
  const indexPath = format || accept === 'application/pdf' ? '' : `${index}/`;
  return `/${dpmm}dpmm/labels/${fromMm(widthMm, 'in')}x${fromMm(heightMm, 'in')}/${indexPath}`;
}

export async function fetchLabelaryPng(
  params: FetchLabelaryPngParams,
  signal?: AbortSignal,
  accept: LabelaryAccept = 'image/png'
): Promise<LabelaryResult> {
  const { zpl, widthMm, heightMm, dpmm, quality, rotation, lint, format } = params;

  if (!zpl.trim()) {
    const err: ZplPreviewError = { code: 'EMPTY_ZPL', message: 'ZPL을 입력해 주세요.' };
    throw err;
  }

  const bytes = new TextEncoder().encode(zpl);
  if (bytes.length > 1024 * 1024) {
    const err: ZplPreviewError = { code: 'BAD_REQUEST', message: 'ZPL 크기가 1MB를 초과합니다.' };
    throw err;
  }

  if (!isValidSizeMm(widthMm) || !isValidSizeMm(heightMm)) {
    const err: ZplPreviewError = {
      code: 'BAD_REQUEST',
      message: `라벨 크기가 유효하지 않습니다. (${LABEL_MIN_MM}~${LABEL_MAX_MM}mm)`,
    };
    throw err;
  }

  if (!isValidDpmm(dpmm)) {
    const err: ZplPreviewError = { code: 'BAD_REQUEST', message: '잘못된 dpmm 값입니다.' };
    throw err;
  }

  const path = labelaryPath(params, accept);

  try {
    const res = await labelaryClient.post<Blob>(path, zpl, {
      headers: {
        Accept: accept,
        ...(quality && quality !== 'Grayscale' && { 'X-Quality': quality }),
        ...(rotation && { 'X-Rotation': String(rotation) }),
        ...(lint && { 'X-Linter': 'On' }),
        ...(format && { 'X-Formatter': 'On' }),
      },
      signal,
    });

    return {
      blob: res.data,
      warnings: parseZplWarnings(res.headers['x-warnings'], bytes),
      total: Number(res.headers['x-total-count']) || 1,
    };
  } catch (e) {
    if (isCancel(e) || (e instanceof Error && e.name === 'AbortError')) throw e;

    if (isAxiosError(e)) {
      if (e.code === 'ECONNABORTED') throw e;
      // 응답 없음: 서버에 도달하지 못한 네트워크 오류
      if (!e.response) throw NETWORK_ERROR;

      const status = e.response?.status;

      if (status === 429) {
        const retryAfterSeconds = parseRetryAfterSeconds(
          e.response?.headers['retry-after'] ?? null
        );
        const err: ZplPreviewError = {
          code: 'RATE_LIMIT',
          message: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.',
          retryAfterSeconds,
        };
        throw err;
      }

      // 404 + X-Total-Count 0: 라벨 미생성. 1 이상: 라벨 번호 범위 초과
      const total = Number(e.response.headers['x-total-count']);
      if (status === 404 && total > 0) {
        const err: ZplPreviewError = {
          code: 'INDEX_OUT_OF_RANGE',
          message: `라벨 번호가 범위를 벗어났습니다. (전체 ${total}개)`,
          total,
        };
        throw err;
      }

      let message = `오류가 발생했습니다. (HTTP ${status})`;
      const data: unknown = e.response?.data;
      if (data instanceof Blob) {
        try {
          const text = await data.text();
          if (text) message = text.substring(0, 200);
        } catch {
          // Blob 본문을 읽지 못하면 위의 HTTP 상태 기본 메시지를 그대로 쓴다.
        }
      }
      const err: ZplPreviewError = { code: 'BAD_REQUEST', message };
      throw err;
    }

    throw NETWORK_ERROR;
  }
}
