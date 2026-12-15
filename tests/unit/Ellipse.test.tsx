import { describe, it, expect } from 'vitest';
import { renderEllipse } from '@zpl-kit/zpl-core';
import { Ellipse } from '@zpl-kit/react-zpl';

describe('Ellipse', () => {
  describe('renderEllipse', () => {
    it('기본값으로 ^FO0,0^GE{width},{height},1,B^FS 생성', () => {
      expect(renderEllipse({ width: 80, height: 40 })).toBe('^FO0,0^GE80,40,1,B^FS');
    });

    it('fieldOrigin, thickness, lineColor 지정 시 올바른 ZPL 생성', () => {
      expect(
        renderEllipse({
          width: 100,
          height: 60,
          fieldOriginX: 10,
          fieldOriginY: 20,
          thickness: 3,
          lineColor: 'B',
        })
      ).toBe('^FO10,20^GE100,60,3,B^FS');
    });

    it('흰색 타원(lineColor=W) 생성', () => {
      expect(renderEllipse({ width: 80, height: 40, lineColor: 'W' })).toContain('^GE80,40,1,W^FS');
    });

    it('fieldReverse true 시 ^FO 다음에 ^FR 출력', () => {
      expect(renderEllipse({ width: 80, height: 40, fieldReverse: true })).toBe(
        '^FO0,0^FR^GE80,40,1,B^FS'
      );
    });
  });

  describe('renderEllipse - 검증', () => {
    it('width < 3 시 에러 throw', () => {
      expect(() => renderEllipse({ width: 2, height: 40 })).toThrow(
        'width와 height는 3~4095 사이여야 합니다'
      );
    });

    it('height < 3 시 에러 throw', () => {
      expect(() => renderEllipse({ width: 80, height: 2 })).toThrow(
        'width와 height는 3~4095 사이여야 합니다'
      );
    });

    it('width > 4095 시 에러 throw', () => {
      expect(() => renderEllipse({ width: 4096, height: 40 })).toThrow(
        'width와 height는 3~4095 사이여야 합니다'
      );
    });

    it('thickness < 1 시 에러 throw', () => {
      expect(() => renderEllipse({ width: 80, height: 40, thickness: 0 })).toThrow(
        'thickness는 1~4095 사이여야 합니다'
      );
    });

    it('thickness > 4095 시 에러 throw', () => {
      expect(() => renderEllipse({ width: 80, height: 40, thickness: 4096 })).toThrow(
        'thickness는 1~4095 사이여야 합니다'
      );
    });

    it('width, thickness가 NaN이면 에러 throw', () => {
      expect(() => renderEllipse({ width: NaN, height: 40 })).toThrow(
        'width와 height는 3~4095 사이여야 합니다'
      );
      expect(() => renderEllipse({ width: 80, height: 40, thickness: NaN })).toThrow(
        'renderEllipse: thickness는 1~4095 사이여야 합니다. (thickness=NaN)'
      );
    });

    it('fieldReverse가 boolean이 아니면 에러 throw', () => {
      expect(() =>
        renderEllipse({ width: 80, height: 40, fieldReverse: 1 as unknown as boolean })
      ).toThrow('renderEllipse: fieldReverse는 boolean이어야 합니다. (fieldReverse=1)');
    });
  });

  describe('displayName', () => {
    it('Ellipse으로 설정됨', () => {
      expect(Ellipse.displayName).toBe('Ellipse');
    });
  });
});
