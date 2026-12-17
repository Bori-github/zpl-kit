import { describe, expect, it } from 'vitest';
import { renderDataMatrix } from '@zpl-kit/zpl-core';
import { DataMatrix } from '@zpl-kit/react-zpl';
import { defaultLabelContext } from './fixtures/context';

describe('DataMatrix', () => {
  describe('renderDataMatrix', () => {
    it('기본값으로 ^FO, ^BX, ^FD 순서로 ZPL 생성', () => {
      expect(renderDataMatrix({ text: 'ZPL' }, defaultLabelContext)).toBe(
        '^FO0,0^BXN,10,200,,,,_^FDZPL^FS'
      );
    });

    it('각 속성을 ^BX 매개변수에 반영', () => {
      expect(
        renderDataMatrix({ text: 'ZPL', moduleSize: 5, fieldOrientation: 'R' }, defaultLabelContext)
      ).toBe('^FO0,0^BXR,5,200,,,,_^FDZPL^FS');
    });

    it('fieldOrientation이 없으면 라벨 방향 사용', () => {
      expect(
        renderDataMatrix({ text: 'ZPL' }, { ...defaultLabelContext, labelOrientation: 'I' })
      ).toContain('^BXI,10,');
    });

    it('moduleSize가 1 또는 32000이면 ^BX에 그대로 출력', () => {
      expect(renderDataMatrix({ text: 'ZPL', moduleSize: 1 }, defaultLabelContext)).toContain(
        '^BXN,1,'
      );
      expect(renderDataMatrix({ text: 'ZPL', moduleSize: 32000 }, defaultLabelContext)).toContain(
        '^BXN,32000,'
      );
    });

    it('text에 _가 있으면 __로 바꿔 출력', () => {
      expect(renderDataMatrix({ text: 'A_B' }, defaultLabelContext)).toBe(
        '^FO0,0^BXN,10,200,,,,_^FDA__B^FS'
      );
    });

    it('text에 _와 ^가 함께 있으면 ^FH 적용 후 _를 _5F_5F로 출력', () => {
      expect(renderDataMatrix({ text: 'A_^' }, defaultLabelContext)).toContain(
        '^FH^FDA_5F_5F_5E^FS'
      );
    });

    it('fieldReverse가 true이면 ^FO 다음에 ^FR 출력', () => {
      expect(renderDataMatrix({ text: 'ZPL', fieldReverse: true }, defaultLabelContext)).toBe(
        '^FO0,0^FR^BXN,10,200,,,,_^FDZPL^FS'
      );
    });
  });

  describe('renderDataMatrix - 검증', () => {
    it.each([
      { label: '빈 문자열', text: '' },
      { label: '문자열이 아닌 값', text: 1 as unknown as string },
    ])('text가 $label이면 에러 throw', ({ text }) => {
      expect(() => renderDataMatrix({ text }, defaultLabelContext)).toThrow(
        'renderDataMatrix: text는 빈 문자열이 아닌 문자열이어야 합니다.'
      );
    });

    it.each([
      { label: '1 미만(0)', moduleSize: 0 },
      { label: '32000 초과(32001)', moduleSize: 32001 },
      { label: 'NaN', moduleSize: NaN },
      { label: '정수가 아닌 값(2.5)', moduleSize: 2.5 },
    ])('moduleSize가 $label이면 에러 throw', ({ moduleSize }) => {
      expect(() => renderDataMatrix({ text: 'ZPL', moduleSize }, defaultLabelContext)).toThrow(
        `renderDataMatrix: moduleSize는 1~32000 정수여야 합니다. (moduleSize=${moduleSize})`
      );
    });

    it('fieldOrientation이 N, R, I, B 외의 값이면 에러 throw', () => {
      expect(() =>
        renderDataMatrix({ text: 'ZPL', fieldOrientation: 'r' as 'R' }, defaultLabelContext)
      ).toThrow(
        'renderDataMatrix: fieldOrientation는 N, R, I, B 중 하나여야 합니다. (fieldOrientation=r)'
      );
    });

    it('fieldReverse가 boolean이 아니면 에러 throw', () => {
      expect(() =>
        renderDataMatrix(
          { text: 'ZPL', fieldReverse: 1 as unknown as boolean },
          defaultLabelContext
        )
      ).toThrow('renderDataMatrix: fieldReverse는 boolean이어야 합니다. (fieldReverse=1)');
    });
  });

  describe('displayName', () => {
    it('DataMatrix로 설정됨', () => {
      expect(DataMatrix.displayName).toBe('DataMatrix');
    });
  });
});
