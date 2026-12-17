import { describe, expect, it } from 'vitest';

import { barcodeFieldDefault } from '@zpl-kit/zpl-core';

describe('barcodeFieldDefault', () => {
  it('ratio, height를 생략하면 ^BY{모듈 폭}만 출력', () => {
    expect(barcodeFieldDefault({ moduleWidth: 2 })).toBe('^BY2');
  });

  it('ratio만 생략하면 빈 자리를 두고 height 출력', () => {
    expect(barcodeFieldDefault({ moduleWidth: 2, height: 50 })).toBe('^BY2,,50');
  });

  it('모든 매개변수를 지정하면 ^BY{모듈 폭},{비율},{높이} 생성', () => {
    expect(barcodeFieldDefault({ moduleWidth: 2, ratio: 2.5, height: 50 })).toBe('^BY2,2.5,50');
  });
});
