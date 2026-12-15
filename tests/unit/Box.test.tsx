import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { renderBox } from '@zpl-kit/zpl-core';
import { Box, ZplLabel } from '@zpl-kit/react-zpl';

describe('Box', () => {
  describe('renderBox', () => {
    it('기본값으로 ^FO0,0^GB{width},{height},1,B,0^FS 생성', () => {
      expect(renderBox({ width: 120, height: 60 })).toBe('^FO0,0^GB120,60,1,B,0^FS');
    });

    it('fieldOrigin, thickness, lineColor, radius 지정 시 올바른 ZPL 생성', () => {
      expect(
        renderBox({
          width: 84,
          height: 40,
          fieldOriginX: 158,
          fieldOriginY: 320,
          thickness: 2,
          lineColor: 'W',
          radius: 4,
        })
      ).toBe('^FO158,320^GB84,40,2,W,4^FS');
    });

    it('fieldReverse true 시 ^FO 다음에 ^FR 출력', () => {
      expect(renderBox({ width: 120, height: 60, fieldReverse: true })).toBe(
        '^FO0,0^FR^GB120,60,1,B,0^FS'
      );
    });
  });

  describe('renderBox - 검증', () => {
    it('width, height, thickness가 1~32000 밖이거나 NaN이면 에러 throw', () => {
      expect(() => renderBox({ width: 0, height: 60 })).toThrow(
        'renderBox: width는 1~32000 사이여야 합니다. (width=0)'
      );
      expect(() => renderBox({ width: 120, height: 32001 })).toThrow(
        'renderBox: height는 1~32000 사이여야 합니다. (height=32001)'
      );
      expect(() => renderBox({ width: 120, height: 60, thickness: NaN })).toThrow(
        'renderBox: thickness는 1~32000 사이여야 합니다. (thickness=NaN)'
      );
    });

    it('width, height가 thickness보다 작으면 에러 throw', () => {
      expect(() => renderBox({ width: 10, height: 60, thickness: 20 })).toThrow(
        'renderBox: width는 20~32000 사이여야 합니다. (width=10)'
      );
      expect(() => renderBox({ width: 120, height: 10, thickness: 20 })).toThrow(
        'renderBox: height는 20~32000 사이여야 합니다. (height=10)'
      );
    });

    it('thickness가 width 또는 height와 같으면 허용', () => {
      expect(renderBox({ width: 740, height: 150, thickness: 150 })).toBe(
        '^FO0,0^GB740,150,150,B,0^FS'
      );
    });

    it('radius가 0~8 밖이면 에러 throw', () => {
      expect(() => renderBox({ width: 120, height: 60, radius: 9 })).toThrow(
        'renderBox: radius는 0~8 사이여야 합니다. (radius=9)'
      );
    });

    it('fieldReverse가 boolean이 아니면 에러 throw', () => {
      expect(() =>
        renderBox({ width: 120, height: 60, fieldReverse: 1 as unknown as boolean })
      ).toThrow('renderBox: fieldReverse는 boolean이어야 합니다. (fieldReverse=1)');
    });
  });

  describe('print', () => {
    it('React 트리를 renderBox와 같은 ZPL로 변환', () => {
      const element = createElement(
        ZplLabel,
        { width: 400, height: 300 },
        createElement(Box, { width: 120, height: 60, radius: 2 })
      );

      expect(ZplLabel.print(element)).toContain('^FO0,0^GB120,60,1,B,2^FS');
    });
  });

  describe('displayName', () => {
    it('Box로 설정됨', () => {
      expect(Box.displayName).toBe('Box');
    });
  });
});
