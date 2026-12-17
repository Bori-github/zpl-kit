import { describe, expect, it } from 'vitest';
import { renderEan13 } from '@zpl-kit/zpl-core';
import { Ean13 } from '@zpl-kit/react-zpl';
import { defaultLabelContext } from './fixtures/context';

describe('Ean13', () => {
  describe('renderEan13', () => {
    it('기본값으로 ^FO, ^BY, ^BE, ^FD 순서로 ZPL 생성', () => {
      expect(renderEan13({ text: '590123412345', height: 100 }, defaultLabelContext)).toBe(
        '^FO0,0^BY2^BEN,100,Y,N^FD590123412345^FS'
      );
    });

    it('각 속성을 ^BY, ^BE 매개변수에 반영', () => {
      expect(
        renderEan13(
          {
            text: '590123412345',
            height: 50,
            moduleWidth: 3,
            fieldOrientation: 'R',
            interpretationLine: false,
            interpretationLineAbove: true,
          },
          defaultLabelContext
        )
      ).toBe('^FO0,0^BY3^BER,50,N,Y^FD590123412345^FS');
    });

    it('fieldOrientation이 없으면 라벨 방향 사용', () => {
      expect(
        renderEan13(
          { text: '590123412345', height: 10 },
          { ...defaultLabelContext, labelOrientation: 'I' }
        )
      ).toContain('^BEI,10,');
    });

    it('moduleWidth가 1 또는 10이면 ^BY에 그대로 출력', () => {
      expect(
        renderEan13({ text: '590123412345', height: 10, moduleWidth: 1 }, defaultLabelContext)
      ).toContain('^BY1^');
      expect(
        renderEan13({ text: '590123412345', height: 10, moduleWidth: 10 }, defaultLabelContext)
      ).toContain('^BY10^');
    });

    it('height가 1 또는 32000이면 ^BE에 그대로 출력', () => {
      expect(renderEan13({ text: '590123412345', height: 1 }, defaultLabelContext)).toContain(
        '^BEN,1,'
      );
      expect(renderEan13({ text: '590123412345', height: 32000 }, defaultLabelContext)).toContain(
        '^BEN,32000,'
      );
    });

    it('fieldReverse가 true이면 ^FO 다음에 ^FR 출력', () => {
      expect(
        renderEan13({ text: '590123412345', height: 10, fieldReverse: true }, defaultLabelContext)
      ).toBe('^FO0,0^FR^BY2^BEN,10,Y,N^FD590123412345^FS');
    });
  });

  describe('renderEan13 - 검증', () => {
    it.each([
      { label: '11자리', text: '59012341234' },
      { label: '13자리(확인 숫자 포함)', text: '5901234123457' },
      { label: '숫자 아닌 문자 포함', text: '59012341234A' },
      { label: '빈 문자열', text: '' },
    ])('text가 $label이면 에러 throw', ({ text }) => {
      expect(() => renderEan13({ text, height: 10 }, defaultLabelContext)).toThrow(
        `renderEan13: text는 숫자 12자리여야 합니다. (text=${text})`
      );
    });

    it.each([
      { label: '1 미만(0)', height: 0 },
      { label: '32000 초과(32001)', height: 32001 },
      { label: 'NaN', height: NaN },
      { label: '정수가 아닌 값(50.5)', height: 50.5 },
    ])('height가 $label이면 에러 throw', ({ height }) => {
      expect(() => renderEan13({ text: '590123412345', height }, defaultLabelContext)).toThrow(
        `renderEan13: height는 1~32000 정수여야 합니다. (height=${height})`
      );
    });

    it.each([
      { label: '1 미만(0)', moduleWidth: 0 },
      { label: '10 초과(11)', moduleWidth: 11 },
      { label: '정수가 아닌 값(2.5)', moduleWidth: 2.5 },
    ])('moduleWidth가 $label이면 에러 throw', ({ moduleWidth }) => {
      expect(() =>
        renderEan13({ text: '590123412345', height: 10, moduleWidth }, defaultLabelContext)
      ).toThrow(`renderEan13: moduleWidth는 1~10 정수여야 합니다. (moduleWidth=${moduleWidth})`);
    });

    it('fieldOrientation이 N, R, I, B 외의 값이면 에러 throw', () => {
      expect(() =>
        renderEan13(
          { text: '590123412345', height: 10, fieldOrientation: 'r' as 'R' },
          defaultLabelContext
        )
      ).toThrow(
        'renderEan13: fieldOrientation는 N, R, I, B 중 하나여야 합니다. (fieldOrientation=r)'
      );
    });

    it.each([
      { label: 'interpretationLine', props: { interpretationLine: 'false' } },
      { label: 'interpretationLineAbove', props: { interpretationLineAbove: 1 } },
    ])('$label이 boolean이 아니면 에러 throw', ({ label, props }) => {
      expect(() =>
        renderEan13(
          { text: '590123412345', height: 10, ...(props as unknown as Record<string, boolean>) },
          defaultLabelContext
        )
      ).toThrow(`renderEan13: ${label}는 boolean이어야 합니다.`);
    });

    it('fieldReverse가 boolean이 아니면 에러 throw', () => {
      expect(() =>
        renderEan13(
          { text: '590123412345', height: 10, fieldReverse: 1 as unknown as boolean },
          defaultLabelContext
        )
      ).toThrow('renderEan13: fieldReverse는 boolean이어야 합니다. (fieldReverse=1)');
    });
  });

  describe('displayName', () => {
    it('Ean13으로 설정됨', () => {
      expect(Ean13.displayName).toBe('Ean13');
    });
  });
});
