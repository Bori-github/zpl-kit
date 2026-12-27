import { useCallback, useEffect, useRef, useState } from 'react';
import { skipToken, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchLabelaryPng } from '../api/labelary';
import type { FetchLabelaryPngParams, LabelaryResult, ZplPreviewError, ZplWarning } from './types';

const NO_WARNINGS: ZplWarning[] = [];
const REQUEST_INTERVAL_MS = 400;
const PREVIEW_GC_TIME_MS = 60_000;

const previewKey = (params: FetchLabelaryPngParams | null) => ['labelary', params] as const;

// Blob별 이미지 URL을 캐싱하고, 캐시 삭제 및 훅 unmount 시 URL 해제
const imageUrls = new Map<Blob, string>();

function imageUrlOf(blob: Blob) {
  let url = imageUrls.get(blob);
  if (!url) {
    url = URL.createObjectURL(blob);
    imageUrls.set(blob, url);
  }
  return url;
}

function revokeImageUrl(blob: Blob) {
  const url = imageUrls.get(blob);
  if (!url) return;
  URL.revokeObjectURL(url);
  imageUrls.delete(blob);
}

export function useZplPreview() {
  const queryClient = useQueryClient();
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const scheduleTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastRequestRef = useRef(0);

  const [request, setRequest] = useState<FetchLabelaryPngParams | null>(null);
  const [retryCountdown, setRetryCountdown] = useState(0);
  const [retryAfterSeconds, setRetryAfterSeconds] = useState(0);
  const [total, setTotal] = useState(1);

  const startCountdown = useCallback((seconds: number) => {
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    setRetryCountdown(seconds);
    setRetryAfterSeconds(seconds);

    countdownIntervalRef.current = setInterval(() => {
      setRetryCountdown((prev) => {
        if (prev <= 1) {
          if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const { data, error, isFetching } = useQuery<LabelaryResult, ZplPreviewError>({
    queryKey: previewKey(request),
    queryFn: request
      ? async ({ signal }) => {
          try {
            return await fetchLabelaryPng({ ...request, lint: true }, signal);
          } catch (e) {
            const err = e as ZplPreviewError;
            if (err.code === 'RATE_LIMIT') startCountdown(err.retryAfterSeconds);
            throw e;
          }
        }
      : skipToken,
    staleTime: Infinity,
    gcTime: PREVIEW_GC_TIME_MS,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  // 전체 라벨 수는 마지막 성공 응답 기준. 요청 실패 시에도 라벨 이동 유지
  if (data && data.total !== total) setTotal(data.total);

  useEffect(
    () => () => {
      clearTimeout(scheduleTimerRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    },
    []
  );

  useEffect(() => {
    const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
      if (event.type !== 'removed' || event.query.queryKey[0] !== 'labelary') return;
      const removed = event.query.state.data as LabelaryResult | undefined;
      if (removed) revokeImageUrl(removed.blob);
    });
    return () => {
      unsubscribe();
      for (const url of imageUrls.values()) URL.revokeObjectURL(url);
      imageUrls.clear();
    };
  }, [queryClient]);

  const trigger = useCallback(
    (params: FetchLabelaryPngParams) => {
      if (countdownIntervalRef.current) return;
      const now = Date.now();
      if (now - lastRequestRef.current < REQUEST_INTERVAL_MS) return;
      lastRequestRef.current = now;
      clearTimeout(scheduleTimerRef.current);
      void queryClient.invalidateQueries({
        queryKey: previewKey(params),
        exact: true,
        predicate: (query) => query.state.status === 'error',
      });
      setRequest(params);
    },
    [queryClient]
  );

  // 연속 호출은 마지막 요청만 실행. 실행 시점에 요청 제한 카운트다운 중이면 실행하지 않음
  const schedule = useCallback(
    (params: FetchLabelaryPngParams) => {
      if (!params.zpl.trim()) return;
      clearTimeout(scheduleTimerRef.current);
      if (queryClient.getQueryData(previewKey(params))) {
        setRequest(params);
        return;
      }
      scheduleTimerRef.current = setTimeout(() => {
        if (!countdownIntervalRef.current) setRequest(params);
      }, REQUEST_INTERVAL_MS);
    },
    [queryClient]
  );

  const clearPreview = () => {
    clearTimeout(scheduleTimerRef.current);
    setRequest(null);
    setTotal(1);
  };

  return {
    trigger,
    schedule,
    clearPreview,
    imageUrl: data ? imageUrlOf(data.blob) : null,
    isPending: isFetching,
    error,
    retryCountdown,
    retryAfterSeconds,
    warnings: data?.warnings ?? NO_WARNINGS,
    total,
  };
}
