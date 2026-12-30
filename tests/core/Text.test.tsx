import { describe, expect, it } from 'vitest';
import { renderText } from '@zpl-kit/zpl-core';
import { defaultLabelContext } from './fixtures/context';

describe('Text', () => {
  describe('renderText', () => {
    it('fieldOrigin, fieldOrientation을 지정하면 지정한 값으로 ZPL 생성', () => {
      expect(
        renderText(
          { text: 'A', fieldOriginX: 10, fieldOriginY: 20, fieldOrientation: 'R' },
          defaultLabelContext
        )
      ).toBe('^FO10,20^AJR,30,30^FDA^FS');
    });

    it('fontInherit가 false이면 지정한 폰트로 ^A 생성', () => {
      expect(
        renderText(
          { text: 'A', fontInherit: false, fontName: '0', fontWidth: 20, fontHeight: 40 },
          defaultLabelContext
        )
      ).toBe('^FO0,0^A0N,40,20^FDA^FS');
    });

    it('fieldReverse가 true이면 ^FO 다음에 ^FR 출력', () => {
      expect(renderText({ text: 'A', fieldReverse: true }, defaultLabelContext)).toBe(
        '^FO0,0^FR^AJN,30,30^FDA^FS'
      );
    });

    it('fieldReverse가 false이면 ^FR 미출력', () => {
      expect(renderText({ text: 'A', fieldReverse: false }, defaultLabelContext)).toBe(
        '^FO0,0^AJN,30,30^FDA^FS'
      );
    });

    it('fieldReverse, fontInherit false를 함께 지정하면 ^FR 다음에 지정한 폰트로 ^A 생성', () => {
      expect(
        renderText(
          {
            text: 'A',
            fieldReverse: true,
            fontInherit: false,
            fontName: '0',
            fontWidth: 20,
            fontHeight: 40,
          },
          defaultLabelContext
        )
      ).toBe('^FO0,0^FR^A0N,40,20^FDA^FS');
    });
  });

  describe('renderText - 검증', () => {
    it('text가 문자열이 아니면 에러 throw', () => {
      expect(() => renderText({ text: 1 as unknown as string }, defaultLabelContext)).toThrow(
        'renderText: text는 문자열이어야 합니다.'
      );
    });

    it('fieldReverse가 boolean이 아니면 에러 throw', () => {
      expect(() =>
        renderText({ text: 'A', fieldReverse: 'false' as unknown as boolean }, defaultLabelContext)
      ).toThrow('renderText: fieldReverse는 boolean이어야 합니다. (fieldReverse=false)');
    });

    it.each([
      { label: 'NaN', key: 'defaultFontWidth', value: NaN },
      { label: 'Infinity', key: 'defaultFontHeight', value: Infinity },
    ])('context의 $key가 $label이면 에러 throw', ({ key, value }) => {
      expect(() => renderText({ text: 'A' }, { ...defaultLabelContext, [key]: value })).toThrow(
        `renderText: ${key}는 0~32000 사이여야 합니다. (${key}=${value})`
      );
    });

    it.each([
      { label: '두 글자(JJ)', value: 'JJ' },
      { label: '소문자(j)', value: 'j' },
      { label: 'ZPL 명령 포함(0^XZ)', value: '0^XZ' },
    ])('fontName이 $label이면 에러 throw', ({ value }) => {
      const props = {
        text: 'A',
        fontInherit: false as const,
        fontName: value,
        fontWidth: 20,
        fontHeight: 20,
      };
      expect(() => renderText(props, defaultLabelContext)).toThrow(
        `fontName는 A~Z, 0~9 중 한 글자여야 합니다. (fontName=${value})`
      );
    });

    it.each([
      { label: '두 글자(JJ)', value: 'JJ' },
      { label: '소문자(j)', value: 'j' },
      { label: 'ZPL 명령 포함(0^XZ)', value: '0^XZ' },
    ])('context의 defaultFontName이 $label이면 에러 throw', ({ value }) => {
      expect(() =>
        renderText({ text: 'A' }, { ...defaultLabelContext, defaultFontName: value })
      ).toThrow(`defaultFontName는 A~Z, 0~9 중 한 글자여야 합니다. (defaultFontName=${value})`);
    });
  });
});
