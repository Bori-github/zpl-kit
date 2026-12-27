// @vitest-environment happy-dom
import type { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchLabelaryPng } from '../api/labelary';
import type { FetchLabelaryPngParams, LabelaryResult, ZplPreviewError } from './types';
import { useZplPreview } from './use-zpl-preview';

vi.mock('../api/labelary', () => ({ fetchLabelaryPng: vi.fn<typeof fetchLabelaryPng>() }));
const fetchMock = vi.mocked(fetchLabelaryPng);

const PARAMS: FetchLabelaryPngParams = {
  zpl: '^XA^XZ^XA^XZ',
  widthMm: 100,
  heightMm: 50,
  dpmm: 8,
  index: 0,
};
const SECOND_LABEL: FetchLabelaryPngParams = { ...PARAMS, index: 1 };
const NETWORK_ERROR: ZplPreviewError = { code: 'NETWORK', message: '' };
const RATE_LIMIT_ERROR: ZplPreviewError = { code: 'RATE_LIMIT', message: '', retryAfterSeconds: 5 };

const labelaryResult = (total = 2): LabelaryResult => ({ blob: new Blob(), warnings: [], total });

function deferred() {
  let resolve!: (value: LabelaryResult) => void;
  const promise = new Promise<LabelaryResult>((r) => (resolve = r));
  return { promise, resolve };
}

function renderPreview() {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useZplPreview(), { wrapper });
}

let urlCount = 0;

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  urlCount = 0;
  vi.spyOn(URL, 'createObjectURL').mockImplementation(() => `blob:${++urlCount}`);
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

// trigger의 400ms 간격 제한을 넘기기 위해 시간 진행
const wait = () => act(() => vi.advanceTimersByTimeAsync(500));

describe('useZplPreview', () => {
  it('이전 라벨 응답이 늦게 도착하면 현재 라벨 이미지 유지', async () => {
    const late = deferred();
    fetchMock.mockReturnValueOnce(late.promise).mockResolvedValueOnce(labelaryResult());
    const { result } = renderPreview();

    act(() => result.current.trigger(PARAMS));
    await wait();
    act(() => result.current.trigger(SECOND_LABEL));
    await waitFor(() => expect(result.current.imageUrl).not.toBeNull());
    const current = result.current.imageUrl;

    await act(async () => late.resolve(labelaryResult()));
    expect(result.current.imageUrl).toBe(current);
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
  });

  it('요청 중인 값으로 다시 실행하면 오류 없이 요청 1회', async () => {
    const pending = deferred();
    fetchMock.mockReturnValueOnce(pending.promise);
    const { result } = renderPreview();

    act(() => result.current.trigger(PARAMS));
    await wait();
    act(() => result.current.trigger(PARAMS));
    await act(async () => pending.resolve(labelaryResult()));

    await waitFor(() => expect(result.current.imageUrl).not.toBeNull());
    expect(result.current.error).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('캐시된 값으로 돌아가면 schedule, trigger 모두 요청 없이 표시', async () => {
    fetchMock.mockResolvedValue(labelaryResult());
    const { result } = renderPreview();

    act(() => result.current.trigger(PARAMS));
    await waitFor(() => expect(result.current.imageUrl).not.toBeNull());
    act(() => result.current.schedule(SECOND_LABEL));
    await wait();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    act(() => result.current.schedule(PARAMS));
    await waitFor(() => expect(result.current.isPending).toBe(false));
    await wait();
    act(() => result.current.trigger(SECOND_LABEL));
    await wait();

    expect(result.current.imageUrl).not.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('실패한 값으로 다시 실행하면 재요청', async () => {
    fetchMock.mockRejectedValueOnce(NETWORK_ERROR).mockResolvedValueOnce(labelaryResult());
    const { result } = renderPreview();

    act(() => result.current.trigger(PARAMS));
    await waitFor(() => expect(result.current.error).toEqual(NETWORK_ERROR));
    await wait();
    act(() => result.current.trigger(PARAMS));

    await waitFor(() => expect(result.current.imageUrl).not.toBeNull());
    expect(result.current.error).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('429 응답이면 재시도 없이 카운트다운 시작, 전체 라벨 수 유지', async () => {
    fetchMock.mockResolvedValueOnce(labelaryResult(3)).mockRejectedValueOnce(RATE_LIMIT_ERROR);
    const { result } = renderPreview();

    act(() => result.current.trigger(PARAMS));
    await waitFor(() => expect(result.current.total).toBe(3));
    await wait();
    act(() => result.current.trigger(SECOND_LABEL));

    await waitFor(() => expect(result.current.retryCountdown).toBe(5));
    expect(result.current.error).toEqual(RATE_LIMIT_ERROR);
    expect(result.current.total).toBe(3);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
