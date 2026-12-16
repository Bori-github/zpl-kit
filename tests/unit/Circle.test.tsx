import { describe, it, expect } from 'vitest';
import { renderCircle } from '@zpl-kit/zpl-core';
import { Circle } from '@zpl-kit/react-zpl';

describe('Circle', () => {
  describe('renderCircle', () => {
    it('기본값으로 ^FO0,0^GC{diameter},1,B^FS 생성', () => {
      expect(renderCircle({ diameter: 50 })).toBe('^FO0,0^GC50,1,B^FS');
    });

    it('fieldOrigin, thickness, lineColor를 지정하면 지정한 값으로 ZPL 생성', () => {
      expect(
        renderCircle({
          diameter: 100,
          fieldOriginX: 10,
          fieldOriginY: 20,
          thickness: 5,
          lineColor: 'B',
        })
      ).toBe('^FO10,20^GC100,5,B^FS');
    });

    it('lineColor가 W이면 흰색 원 생성', () => {
      expect(renderCircle({ diameter: 60, lineColor: 'W' })).toContain('^GC60,1,W^FS');
    });

    it('thickness가 diameter 이상이면 채워진 원 허용', () => {
      expect(renderCircle({ diameter: 50, thickness: 50 })).toBe('^FO0,0^GC50,50,B^FS');
    });

    it('fieldReverse가 true이면 ^FO 다음에 ^FR 출력', () => {
      expect(renderCircle({ diameter: 50, fieldReverse: true })).toBe('^FO0,0^FR^GC50,1,B^FS');
    });
  });

  describe('renderCircle - 검증', () => {
    it('diameter가 3 미만이면 에러 throw', () => {
      expect(() => renderCircle({ diameter: 2 })).toThrow('diameter는 3~4095 사이여야 합니다');
    });

    it('diameter가 4095 초과이면 에러 throw', () => {
      expect(() => renderCircle({ diameter: 4096 })).toThrow('diameter는 3~4095 사이여야 합니다');
    });

    it('thickness가 1 미만이면 에러 throw', () => {
      expect(() => renderCircle({ diameter: 50, thickness: 0 })).toThrow(
        'thickness는 1~4095 사이여야 합니다'
      );
    });

    it('thickness가 4095 초과이면 에러 throw', () => {
      expect(() => renderCircle({ diameter: 50, thickness: 4096 })).toThrow(
        'thickness는 1~4095 사이여야 합니다'
      );
    });

    it('diameter가 NaN이면 에러 throw', () => {
      expect(() => renderCircle({ diameter: NaN })).toThrow(
        'renderCircle: diameter는 3~4095 사이여야 합니다. (diameter=NaN)'
      );
    });

    it('fieldReverse가 boolean이 아니면 에러 throw', () => {
      expect(() => renderCircle({ diameter: 50, fieldReverse: 1 as unknown as boolean })).toThrow(
        'renderCircle: fieldReverse는 boolean이어야 합니다. (fieldReverse=1)'
      );
    });
  });

  describe('displayName', () => {
    it('Circle로 설정됨', () => {
      expect(Circle.displayName).toBe('Circle');
    });
  });
});
