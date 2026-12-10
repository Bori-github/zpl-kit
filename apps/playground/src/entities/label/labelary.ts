import axios, { isAxiosError, isCancel } from 'axios';

import { mmToInch } from '@/shared/lib/units';
import { parseZplWarnings } from '@/entities/label/zpl-warnings';
import type {
  FetchLabelaryPngParams,
  LabelaryAccept,
  LabelaryDpmm,
  LabelaryResult,
  ZplPreviewError,
} from '@/entities/label/types';

export const LABEL_MAX_MM = 381;
export const DPMM_VALUES: readonly LabelaryDpmm[] = [6, 8, 12, 24];

const labelaryClient = axios.create({
  baseURL: 'https://api.labelary.com/v1/printers',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  responseType: 'blob',
  timeout: 5000,
});

function validateLabelDimensions(
  w: unknown,
  h: unknown
): { widthMm: number; heightMm: number } | null {
  if (!Number.isFinite(w) || !Number.isFinite(h)) return null;
  const widthMm = Number(w);
  const heightMm = Number(h);
  if (widthMm < 1 || widthMm > LABEL_MAX_MM || heightMm < 1 || heightMm > LABEL_MAX_MM) return null;
  return { widthMm, heightMm };
}

export function isValidDpmm(value: unknown): value is LabelaryDpmm {
  return DPMM_VALUES.includes(value as LabelaryDpmm);
}

export function parseRetryAfterSeconds(header: string | null): number {
  const raw = header ? parseInt(header, 10) : NaN;
  return Math.min(300, Math.max(2, isNaN(raw) || raw < 0 ? 2 : raw));
}

export async function fetchLabelaryPng(
  params: FetchLabelaryPngParams,
  signal?: AbortSignal,
  accept: LabelaryAccept = 'image/png'
): Promise<LabelaryResult> {
  const { zpl, widthMm, heightMm, dpmm, quality, rotation, lint, format } = params;

  if (!zpl.trim()) {
    const err: ZplPreviewError = { code: 'EMPTY_ZPL', message: 'ZPL을 입력해 주세요' };
    throw err;
  }

  const bytes = new TextEncoder().encode(zpl);
  if (bytes.length > 1024 * 1024) {
    const err: ZplPreviewError = { code: 'BAD_REQUEST', message: 'ZPL 크기가 1MB를 초과합니다' };
    throw err;
  }

  const dims = validateLabelDimensions(widthMm, heightMm);
  if (!dims) {
    const err: ZplPreviewError = {
      code: 'BAD_REQUEST',
      message: '라벨 크기가 유효하지 않습니다 (1~381mm)',
    };
    throw err;
  }

  if (!isValidDpmm(dpmm)) {
    const err: ZplPreviewError = { code: 'BAD_REQUEST', message: '잘못된 dpmm 값입니다' };
    throw err;
  }

  const widthInch = mmToInch(dims.widthMm);
  const heightInch = mmToInch(dims.heightMm);
  const path = `/${dpmm}dpmm/labels/${widthInch}x${heightInch}/${format ? '' : '0/'}`;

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

    return { blob: res.data, warnings: parseZplWarnings(res.headers['x-warnings'], bytes) };
  } catch (e) {
    if (isCancel(e) || (e instanceof Error && e.name === 'AbortError')) throw e;

    if (isAxiosError(e)) {
      if (e.code === 'ECONNABORTED') throw e;

      const status = e.response?.status;

      if (status === 429) {
        const retryAfterSeconds = parseRetryAfterSeconds(
          e.response?.headers['retry-after'] ?? null
        );
        const err: ZplPreviewError = {
          code: 'RATE_LIMIT',
          message: '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요',
          retryAfterSeconds,
        };
        throw err;
      }

      let message = `오류가 발생했습니다 (HTTP ${status})`;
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

    const err: ZplPreviewError = { code: 'NETWORK', message: '네트워크 오류가 발생했습니다' };
    throw err;
  }
}
