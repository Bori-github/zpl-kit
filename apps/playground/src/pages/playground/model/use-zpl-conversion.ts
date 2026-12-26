import { useState } from 'react';
import { toReactZplCode, toZplCoreCode } from './generate-code';
import { parseZpl, parseZplProblems, type ParseZplResult, type ZplProblem } from './parse-zpl';

export interface ConversionSource {
  zpl: string;
  width: number;
  height: number;
  index: number;
}

export interface Conversion {
  source: ConversionSource;
  result: ParseZplResult;
  code: { core: string; react: string } | null;
  problems: ZplProblem[];
}

export type ConversionStatus = 'idle' | 'blocked' | 'done' | 'stale';

export const NO_PROBLEMS: ZplProblem[] = [];

export function convertZpl(source: ConversionSource): Conversion {
  const size = { width: source.width, height: source.height };
  const result = parseZpl(source.zpl, size, source.index);
  const code = result.ok ? { core: toZplCoreCode(result), react: toReactZplCode(result) } : null;
  return { source, result, code, problems: parseZplProblems(source.zpl, size) };
}

const sameSource = (a: ConversionSource, b: ConversionSource) =>
  a.zpl === b.zpl && a.width === b.width && a.height === b.height && a.index === b.index;

// 해석 실패 시 source 변경과 무관하게 다음 convert 전까지 blocked
export function conversionStatus(
  conversion: Conversion | null,
  current: ConversionSource
): ConversionStatus {
  if (!conversion) return 'idle';
  if (!conversion.result.ok) return 'blocked';
  return sameSource(conversion.source, current) ? 'done' : 'stale';
}

export function useZplConversion(current: ConversionSource) {
  const [conversion, setConversion] = useState<Conversion | null>(null);
  return {
    conversion,
    status: conversionStatus(conversion, current),
    problems: conversion?.problems ?? NO_PROBLEMS,
    convert: (index = current.index) => setConversion(convertZpl({ ...current, index })),
    convertLabel: (index: number) => {
      if (conversion) setConversion(convertZpl({ ...current, index }));
    },
    reset: () => setConversion(null),
  };
}
