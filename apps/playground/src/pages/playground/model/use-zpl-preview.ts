import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { isCancel } from 'axios';
import { fetchLabelaryPng } from '../api/labelary';
import type { FetchLabelaryPngParams, LabelaryResult, ZplPreviewError, ZplWarning } from './types';

const NO_WARNINGS: ZplWarning[] = [];
const REQUEST_INTERVAL_MS = 400;

export function useZplPreview(onIndexOutOfRange?: (index: number) => void) {
  const isMountedRef = useRef(true);
  const controllerRef = useRef<AbortController | null>(null);
  const imageUrlRef = useRef<string | null>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const scheduleTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastRequestRef = useRef(0);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [retryCountdown, setRetryCountdown] = useState(0);
  const [warnings, setWarnings] = useState<ZplWarning[]>(NO_WARNINGS);
  const [total, setTotal] = useState(1);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      controllerRef.current?.abort();
      clearTimeout(scheduleTimerRef.current);
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
      if (imageUrlRef.current) URL.revokeObjectURL(imageUrlRef.current);
    };
  }, []);

  const startCountdown = (seconds: number) => {
    if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    setRetryCountdown(seconds);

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
  };

  const { mutate, isPending, isError, error, reset } = useMutation<
    LabelaryResult | null,
    ZplPreviewError,
    FetchLabelaryPngParams
  >({
    mutationFn: async (params) => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      const result = await fetchLabelaryPng({ ...params, lint: true }, controller.signal);

      if (controller.signal.aborted) return null;
      return result;
    },
    onSuccess: (result) => {
      if (!result) return;

      const url = URL.createObjectURL(result.blob);
      const prev = imageUrlRef.current;
      imageUrlRef.current = url;
      if (prev) URL.revokeObjectURL(prev);

      if (isMountedRef.current) {
        setImageUrl(url);
        setWarnings(result.warnings);
        setTotal(result.total);
      } else {
        URL.revokeObjectURL(url);
        imageUrlRef.current = null;
      }
    },
    onError: (err, params) => {
      if (isCancel(err)) return;
      if ('name' in (err as unknown as Error)) {
        const name = (err as unknown as Error).name;
        if (name === 'AbortError' || name === 'TimeoutError') return;
      }
      // 라벨 번호 범위 초과 시 마지막 번호로 재요청
      if (err.code === 'INDEX_OUT_OF_RANGE') {
        const index = err.total - 1;
        setTotal(err.total);
        onIndexOutOfRange?.(index);
        mutate({ ...params, index });
        return;
      }
      setWarnings(NO_WARNINGS);
      if (err.code === 'RATE_LIMIT') {
        startCountdown(err.retryAfterSeconds);
      }
    },
    retry: 0,
  });

  const trigger = useCallback(
    (params: FetchLabelaryPngParams) => {
      if (countdownIntervalRef.current) return;
      const now = Date.now();
      if (now - lastRequestRef.current < REQUEST_INTERVAL_MS) return;
      lastRequestRef.current = now;
      clearTimeout(scheduleTimerRef.current);
      mutate(params);
    },
    [mutate]
  );

  // 연속 호출은 마지막 요청만 실행. 실행 시점에 요청 제한 카운트다운 중이면 실행하지 않음
  const schedule = useCallback(
    (params: FetchLabelaryPngParams) => {
      if (!params.zpl.trim()) return;
      clearTimeout(scheduleTimerRef.current);
      scheduleTimerRef.current = setTimeout(() => {
        if (!countdownIntervalRef.current) mutate(params);
      }, REQUEST_INTERVAL_MS);
    },
    [mutate]
  );

  const clearPreview = () => {
    clearTimeout(scheduleTimerRef.current);
    controllerRef.current?.abort();
    reset();
    if (imageUrlRef.current) {
      URL.revokeObjectURL(imageUrlRef.current);
      imageUrlRef.current = null;
    }
    setImageUrl(null);
    setWarnings(NO_WARNINGS);
    setTotal(1);
  };

  return {
    trigger,
    schedule,
    clearPreview,
    imageUrl,
    isPending,
    isError,
    error: isError ? (error as ZplPreviewError) : null,
    retryCountdown,
    warnings,
    total,
  };
}
