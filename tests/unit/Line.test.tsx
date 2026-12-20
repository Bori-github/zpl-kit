import { describe, it, expect } from 'vitest';
import { renderLine } from '@zpl-kit/zpl-core';
import { Line } from '@zpl-kit/react-zpl';

describe('Line', () => {
  describe('renderLine - 수평선', () => {
    it('기본값으로 ^FO0,0^GB{length},1,1,B,0^FS 생성', () => {
      expect(renderLine({ length: 100, direction: 'horizontal' })).toBe('^FO0,0^GB100,1,1,B,0^FS');
    });

    it('fieldOrigin, thickness, lineColor를 지정하면 지정한 값으로 ZPL 생성', () => {
      expect(
        renderLine({
          length: 100,
          direction: 'horizontal',
          fieldOriginX: 10,
          fieldOriginY: 20,
          thickness: 2,
          lineColor: 'B',
        })
      ).toBe('^FO10,20^GB100,2,2,B,0^FS');
    });

    it('lineColor가 W이면 흰색 라인 생성', () => {
      expect(renderLine({ length: 50, direction: 'horizontal', lineColor: 'W' })).toContain(
        '^GB50,1,1,W,0^FS'
      );
    });

    it('fieldReverse가 true이면 ^FO 다음에 ^FR 출력', () => {
      expect(renderLine({ length: 50, direction: 'horizontal', fieldReverse: true })).toBe(
        '^FO0,0^FR^GB50,1,1,B,0^FS'
      );
    });
  });

  describe('renderLine - 수직선', () => {
    it('기본값으로 ^FO0,0^GB1,{length},1,B,0^FS 생성', () => {
      expect(renderLine({ length: 50, direction: 'vertical' })).toBe('^FO0,0^GB1,50,1,B,0^FS');
    });

    it('fieldOrigin, thickness를 지정하면 지정한 값으로 ZPL 생성', () => {
      expect(
        renderLine({
          length: 80,
          direction: 'vertical',
          fieldOriginX: 30,
          fieldOriginY: 40,
          thickness: 3,
        })
      ).toBe('^FO30,40^GB3,80,3,B,0^FS');
    });
  });

  describe('renderLine - 검증', () => {
    it('length가 1 미만이면 에러 throw', () => {
      expect(() => renderLine({ length: 0, direction: 'horizontal' })).toThrow(
        'length는 1~32000 사이여야 합니다'
      );
    });

    it('length가 음수이면 에러 throw', () => {
      expect(() => renderLine({ length: -10, direction: 'vertical' })).toThrow(
        'length는 1~32000 사이여야 합니다'
      );
    });

    it('thickness가 1 미만이면 에러 throw', () => {
      expect(() => renderLine({ length: 100, direction: 'horizontal', thickness: 0 })).toThrow(
        'thickness는 1~32000 사이여야 합니다'
      );
    });

    it('length가 NaN이면 에러 throw', () => {
      expect(() => renderLine({ length: NaN, direction: 'horizontal' })).toThrow(
        'renderLine: length는 1~32000 사이여야 합니다. (length=NaN)'
      );
    });

    it('length가 Infinity이면 에러 throw', () => {
      expect(() => renderLine({ length: Infinity, direction: 'horizontal' })).toThrow(
        'renderLine: length는 1~32000 사이여야 합니다. (length=Infinity)'
      );
    });

    it('length, thickness가 32000을 넘으면 에러 throw', () => {
      expect(() => renderLine({ length: 32001, direction: 'horizontal' })).toThrow(
        'renderLine: length는 1~32000 사이여야 합니다. (length=32001)'
      );
      expect(() => renderLine({ length: 100, direction: 'vertical', thickness: 32001 })).toThrow(
        'renderLine: thickness는 1~32000 사이여야 합니다. (thickness=32001)'
      );
    });

    it('length가 thickness보다 작으면 에러 throw', () => {
      expect(() => renderLine({ length: 2, direction: 'horizontal', thickness: 10 })).toThrow(
        'renderLine: length는 10~32000 사이여야 합니다. (length=2)'
      );
    });

    it('fieldOriginX가 0~32000 밖이면 에러 throw', () => {
      expect(() => renderLine({ length: 10, direction: 'horizontal', fieldOriginX: -5 })).toThrow(
        'renderLine: fieldOriginX는 0~32000 사이여야 합니다. (fieldOriginX=-5)'
      );
    });

    it('fieldReverse가 boolean이 아니면 에러 throw', () => {
      expect(() =>
        renderLine({ length: 50, direction: 'horizontal', fieldReverse: 1 as unknown as boolean })
      ).toThrow('renderLine: fieldReverse는 boolean이어야 합니다. (fieldReverse=1)');
    });
  });

  describe('displayName', () => {
    it('Line으로 설정됨', () => {
      expect(Line.displayName).toBe('Line');
    });
  });
});
