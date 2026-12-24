import { describe, expect, it } from 'vitest';

import { barcodeQR } from '@zpl-kit/zpl-core';

describe('barcodeQR', () => {
  it('orientation을 지정하면 ^BQ{o},{model},{배율},{오류 정정},{마스크} 생성', () => {
    expect(
      barcodeQR({
        orientation: 'N',
        model: 2,
        magnification: 5,
        errorCorrection: 'Q',
        maskValue: 7,
      })
    ).toBe('^BQN,2,5,Q,7');
  });

  it('magnification이 범위 밖이면 에러 throw', () => {
    expect(() =>
      barcodeQR({
        orientation: 'N',
        model: 2,
        magnification: 0,
        errorCorrection: 'M',
        maskValue: 7,
      })
    ).toThrow('magnification은 1~100이어야 합니다');

    expect(() =>
      barcodeQR({
        orientation: 'N',
        model: 2,
        magnification: 101,
        errorCorrection: 'M',
        maskValue: 7,
      })
    ).toThrow('magnification은 1~100이어야 합니다');
  });

  it('magnification이 NaN이면 에러 throw', () => {
    expect(() =>
      barcodeQR({
        orientation: 'N',
        model: 2,
        magnification: NaN,
        errorCorrection: 'M',
        maskValue: 7,
      })
    ).toThrow('magnification은 1~100이어야 합니다');
  });

  it('maskValue가 0~7 정수가 아니면 에러 throw', () => {
    expect(() =>
      barcodeQR({
        orientation: 'N',
        model: 2,
        magnification: 3,
        errorCorrection: 'H',
        maskValue: 8,
      })
    ).toThrow('maskValue는 0~7 정수여야 합니다');
  });
});
