import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { isCancel } from 'axios';
import { fetchLabelaryPng } from '../api/labelary';
import type { FetchLabelaryPngParams, LabelaryResult, ZplPreviewError, ZplWarning } from './types';

const NO_WARNINGS: ZplWarning[] = [];

export function useZplPreview() {
  const isMountedRef = useRef(true);
  const controllerRef = useRef<AbortController | null>(null);
  const imageUrlRef = useRef<string | null>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [retryCountdown, setRetryCountdown] = useState(0);
  const [warnings, setWarnings] = useState<ZplWarning[]>(NO_WARNINGS);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      controllerRef.current?.abort();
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
      } else {
        URL.revokeObjectURL(url);
        imageUrlRef.current = null;
      }
    },
    onError: (err) => {
      if (isCancel(err)) return;
      if ('name' in (err as unknown as Error)) {
        const name = (err as unknown as Error).name;
        if (name === 'AbortError' || name === 'TimeoutError') return;
      }
      setWarnings(NO_WARNINGS);
      if (err.code === 'RATE_LIMIT') {
        startCountdown(err.retryAfterSeconds);
      }
    },
    retry: 0,
  });

  const clearPreview = useCallback(() => {
    controllerRef.current?.abort();
    reset();
    if (imageUrlRef.current) {
      URL.revokeObjectURL(imageUrlRef.current);
      imageUrlRef.current = null;
    }
    setImageUrl(null);
    setWarnings(NO_WARNINGS);
  }, [reset]);

  return {
    trigger: mutate,
    clearPreview,
    imageUrl,
    isPending,
    isError,
    error: isError ? (error as ZplPreviewError) : null,
    retryCountdown,
    warnings,
  };
}
