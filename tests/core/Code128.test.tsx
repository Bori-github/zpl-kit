import { describe, expect, it } from 'vitest';
import { renderCode128 } from '@zpl-kit/zpl-core';
import { defaultLabelContext } from './fixtures/context';

describe('Code128', () => {
  describe('renderCode128', () => {
    it('기본값으로 ^FO, ^BY, ^BC, ^FD 순서로 ZPL 생성', () => {
      expect(renderCode128({ text: 'CODE128', height: 100 }, defaultLabelContext)).toBe(
        '^FO0,0^BY2^BCN,100,Y,N,N,N^FDCODE128^FS'
      );
    });

    it('각 속성을 ^BY, ^BC 매개변수에 반영', () => {
      expect(
        renderCode128(
          {
            text: '12345678',
            height: 50,
            moduleWidth: 3,
            fieldOrientation: 'R',
            interpretationLine: false,
            interpretationLineAbove: true,
            checkDigit: true,
            mode: 'A',
          },
          defaultLabelContext
        )
      ).toBe('^FO0,0^BY3^BCR,50,N,Y,Y,A^FD12345678^FS');
    });

    it('fieldOrientation이 없으면 라벨 방향 사용', () => {
      expect(
        renderCode128({ text: 'x', height: 10 }, { ...defaultLabelContext, labelOrientation: 'I' })
      ).toContain('^BCI,10,');
    });

    it('text에 서브셋 전환 코드 >가 있으면 그대로 출력', () => {
      expect(renderCode128({ text: '>;>80012345', height: 10 }, defaultLabelContext)).toContain(
        '^FD>;>80012345^FS'
      );
    });

    it.each([
      { label: '전환 코드가 아닌 >B', text: 'A>B' },
      { label: '문자열 끝의 >', text: 'SIZE>' },
    ])('mode가 A이면 text의 $label를 문자로 출력', ({ text }) => {
      expect(renderCode128({ text, height: 10, mode: 'A' }, defaultLabelContext)).toContain(
        `^FD${text}^FS`
      );
    });

    it('mode가 U이고 text가 숫자 19자리이면 그대로 출력', () => {
      expect(
        renderCode128({ text: '1234567890123456789', height: 10, mode: 'U' }, defaultLabelContext)
      ).toContain('^FD1234567890123456789^FS');
    });

    it('text에 ^가 있으면 ^FH로 이스케이프', () => {
      expect(renderCode128({ text: 'A^B', height: 10 }, defaultLabelContext)).toContain(
        '^FH^FDA_5EB^FS'
      );
    });

    it('moduleWidth가 1 또는 10이면 ^BY에 그대로 출력', () => {
      expect(
        renderCode128({ text: 'x', height: 10, moduleWidth: 1 }, defaultLabelContext)
      ).toContain('^BY1^');
      expect(
        renderCode128({ text: 'x', height: 10, moduleWidth: 10 }, defaultLabelContext)
      ).toContain('^BY10^');
    });

    it('height가 1 또는 32000이면 ^BC에 그대로 출력', () => {
      expect(renderCode128({ text: 'x', height: 1 }, defaultLabelContext)).toContain('^BCN,1,');
      expect(renderCode128({ text: 'x', height: 32000 }, defaultLabelContext)).toContain(
        '^BCN,32000,'
      );
    });

    it('fieldReverse가 true이면 ^FO 다음에 ^FR 출력', () => {
      expect(
        renderCode128({ text: 'x', height: 10, fieldReverse: true }, defaultLabelContext)
      ).toBe('^FO0,0^FR^BY2^BCN,10,Y,N,N,N^FDx^FS');
    });
  });

  describe('renderCode128 - 검증', () => {
    it('text가 빈 문자열이면 에러 throw', () => {
      expect(() => renderCode128({ text: '', height: 10 }, defaultLabelContext)).toThrow(
        'text는 빈 문자열일 수 없습니다'
      );
    });

    it.each([
      { label: 'ASCII 밖 문자(한글)', text: '상품A' },
      { label: '문자열 끝의 >', text: 'SIZE>' },
      { label: '전환 코드가 아닌 >B', text: 'A>B' },
    ])('text에 $label이 있으면 에러 throw', ({ text }) => {
      expect(() => renderCode128({ text, height: 10 }, defaultLabelContext)).toThrow(
        'renderCode128: text'
      );
    });

    it('mode가 N이고 text에 전환 코드가 아닌 >가 있으면 >0 안내와 함께 에러 throw', () => {
      expect(() => renderCode128({ text: 'A>B', height: 10 }, defaultLabelContext)).toThrow(
        '문자 >는 >0으로 입력합니다.'
      );
    });

    it('mode가 D이고 text에 전환 코드가 아닌 >가 있으면 >0 안내 없이 에러 throw', () => {
      expect(() =>
        renderCode128({ text: 'A>B', height: 10, mode: 'D' }, defaultLabelContext)
      ).toThrow(
        new Error(
          'renderCode128: text의 > 뒤에는 서브셋 전환 코드(<, 0, =, 1~9, :, ;)가 와야 합니다.'
        )
      );
    });

    it.each([
      { label: '18자리', text: '123456789012345678' },
      { label: '20자리', text: '12345678901234567890' },
      { label: '숫자 외 문자 포함', text: '123456789012345678A' },
    ])('mode가 U이고 text가 $label이면 에러 throw', ({ text }) => {
      expect(() => renderCode128({ text, height: 10, mode: 'U' }, defaultLabelContext)).toThrow(
        `renderCode128: mode가 U이면 text는 숫자 19자리여야 합니다. (text=${text})`
      );
    });

    it.each([
      { label: '1 미만(0)', height: 0 },
      { label: '32000 초과(32001)', height: 32001 },
      { label: 'NaN', height: NaN },
      { label: '정수가 아닌 값(50.5)', height: 50.5 },
    ])('height가 $label이면 에러 throw', ({ height }) => {
      expect(() => renderCode128({ text: 'x', height }, defaultLabelContext)).toThrow(
        `renderCode128: height는 1~32000 정수여야 합니다. (height=${height})`
      );
    });

    it.each([
      { label: '1 미만(0)', moduleWidth: 0 },
      { label: '10 초과(11)', moduleWidth: 11 },
      { label: '정수가 아닌 값(2.5)', moduleWidth: 2.5 },
    ])('moduleWidth가 $label이면 에러 throw', ({ moduleWidth }) => {
      expect(() =>
        renderCode128({ text: 'x', height: 10, moduleWidth }, defaultLabelContext)
      ).toThrow(`renderCode128: moduleWidth는 1~10 정수여야 합니다. (moduleWidth=${moduleWidth})`);
    });

    it('mode가 N, U, A, D 외의 값이면 에러 throw', () => {
      expect(() =>
        renderCode128({ text: 'x', height: 10, mode: 'X' as 'N' }, defaultLabelContext)
      ).toThrow('renderCode128: mode는 N, U, A, D 중 하나여야 합니다. (mode=X)');
    });

    it('fieldOrientation이 N, R, I, B 외의 값이면 에러 throw', () => {
      expect(() =>
        renderCode128({ text: 'x', height: 10, fieldOrientation: 'r' as 'R' }, defaultLabelContext)
      ).toThrow(
        'renderCode128: fieldOrientation는 N, R, I, B 중 하나여야 합니다. (fieldOrientation=r)'
      );
    });

    it.each([
      { label: 'interpretationLine', props: { interpretationLine: 'false' } },
      { label: 'interpretationLineAbove', props: { interpretationLineAbove: 1 } },
      { label: 'checkDigit', props: { checkDigit: 'N' } },
    ])('$label이 boolean이 아니면 에러 throw', ({ label, props }) => {
      expect(() =>
        renderCode128(
          { text: 'x', height: 10, ...(props as unknown as Record<string, boolean>) },
          defaultLabelContext
        )
      ).toThrow(`renderCode128: ${label}는 boolean이어야 합니다.`);
    });

    it('fieldReverse가 boolean이 아니면 에러 throw', () => {
      expect(() =>
        renderCode128(
          { text: 'x', height: 10, fieldReverse: 1 as unknown as boolean },
          defaultLabelContext
        )
      ).toThrow('renderCode128: fieldReverse는 boolean이어야 합니다. (fieldReverse=1)');
    });
  });
});
