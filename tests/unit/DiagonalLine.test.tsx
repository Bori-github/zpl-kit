import { describe, it, expect } from 'vitest';
import { renderDiagonalLine } from '@zpl-kit/zpl-core';
import { DiagonalLine } from '@zpl-kit/react-zpl';

describe('DiagonalLine', () => {
  describe('renderDiagonalLine - 대각선', () => {
    it('기본값으로 ^FO0,0^GD{width},{height},1,B,R^FS 생성', () => {
      expect(renderDiagonalLine({ width: 30, height: 30 })).toBe('^FO0,0^GD30,30,1,B,R^FS');
    });

    it('fieldOrigin, thickness, orientation을 지정하면 지정한 값으로 ZPL 생성', () => {
      expect(
        renderDiagonalLine({
          width: 50,
          height: 40,
          orientation: 'L',
          fieldOriginX: 10,
          fieldOriginY: 20,
          thickness: 2,
        })
      ).toBe('^FO10,20^GD50,40,2,B,L^FS');
    });

    it('orientation이 R이면 우하향 대각선 생성', () => {
      expect(renderDiagonalLine({ width: 20, height: 20, orientation: 'R' })).toContain(
        '^GD20,20,1,B,R^FS'
      );
    });

    it('orientation이 L이면 우상향 대각선 생성', () => {
      expect(renderDiagonalLine({ width: 20, height: 20, orientation: 'L' })).toContain(
        '^GD20,20,1,B,L^FS'
      );
    });

    it('fieldReverse가 true이면 ^FO 다음에 ^FR 출력', () => {
      expect(renderDiagonalLine({ width: 30, height: 30, fieldReverse: true })).toBe(
        '^FO0,0^FR^GD30,30,1,B,R^FS'
      );
    });
  });

  describe('renderDiagonalLine - 검증', () => {
    it('width가 3 미만이면 에러 throw', () => {
      expect(() => renderDiagonalLine({ width: 2, height: 30 })).toThrow(
        'width와 height는 3~32000 사이여야 합니다'
      );
    });

    it('height가 3 미만이면 에러 throw', () => {
      expect(() => renderDiagonalLine({ width: 30, height: 2 })).toThrow(
        'width와 height는 3~32000 사이여야 합니다'
      );
    });

    it('thickness가 1 미만이면 에러 throw', () => {
      expect(() => renderDiagonalLine({ width: 30, height: 30, thickness: 0 })).toThrow(
        'thickness는 1~32000 사이여야 합니다'
      );
    });

    it('width, thickness가 NaN이면 에러 throw', () => {
      expect(() => renderDiagonalLine({ width: NaN, height: 30 })).toThrow(
        'width와 height는 3~32000 사이여야 합니다'
      );
      expect(() => renderDiagonalLine({ width: 30, height: 30, thickness: NaN })).toThrow(
        'renderDiagonalLine: thickness는 1~32000 사이여야 합니다. (thickness=NaN)'
      );
    });

    it('width, height, thickness가 32000을 넘으면 에러 throw', () => {
      expect(() => renderDiagonalLine({ width: 32001, height: 30 })).toThrow(
        'renderDiagonalLine: width와 height는 3~32000 사이여야 합니다. (width=32001, height=30)'
      );
      expect(() => renderDiagonalLine({ width: 30, height: 32001 })).toThrow(
        'renderDiagonalLine: width와 height는 3~32000 사이여야 합니다. (width=30, height=32001)'
      );
      expect(() => renderDiagonalLine({ width: 30, height: 30, thickness: 32001 })).toThrow(
        'renderDiagonalLine: thickness는 1~32000 사이여야 합니다. (thickness=32001)'
      );
    });

    it('width가 Infinity이면 에러 throw', () => {
      expect(() => renderDiagonalLine({ width: Infinity, height: 30 })).toThrow(
        'width와 height는 3~32000 사이여야 합니다'
      );
    });

    it('fieldReverse가 boolean이 아니면 에러 throw', () => {
      expect(() =>
        renderDiagonalLine({ width: 30, height: 30, fieldReverse: 1 as unknown as boolean })
      ).toThrow('renderDiagonalLine: fieldReverse는 boolean이어야 합니다. (fieldReverse=1)');
    });
  });

  describe('displayName', () => {
    it('DiagonalLine으로 설정됨', () => {
      expect(DiagonalLine.displayName).toBe('DiagonalLine');
    });
  });
});
