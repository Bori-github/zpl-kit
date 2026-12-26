import { describe, expect, it } from 'vitest';
import { labelaryPath } from './labelary';

const PARAMS = { zpl: '^XA^XZ', widthMm: 50.8, heightMm: 25.4, dpmm: 8 } as const;

describe('labelaryPath', () => {
  it('PNG 요청이면 첫 라벨 번호를 경로에 포함', () => {
    expect(labelaryPath(PARAMS, 'image/png')).toBe('/8dpmm/labels/2x1/0/');
  });

  it('PNG 요청에 라벨 번호를 지정하면 해당 번호를 경로에 포함', () => {
    expect(labelaryPath({ ...PARAMS, index: 2 }, 'image/png')).toBe('/8dpmm/labels/2x1/2/');
  });

  it('PDF 요청이면 라벨 번호를 생략해 전체 라벨 요청', () => {
    expect(labelaryPath(PARAMS, 'application/pdf')).toBe('/8dpmm/labels/2x1/');
  });

  it('포맷 요청이면 라벨 번호 생략', () => {
    expect(labelaryPath({ ...PARAMS, format: true }, 'application/zpl')).toBe('/8dpmm/labels/2x1/');
  });
});
