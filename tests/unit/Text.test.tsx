import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { renderText } from '@zpl-kit/zpl-core';
import { Text, ZplLabel } from '@zpl-kit/react-zpl';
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
  });

  describe('print', () => {
    it('fieldReverse prop을 renderText에 전달', () => {
      const element = createElement(
        ZplLabel,
        { width: 400, height: 300 },
        createElement(Text, { fieldReverse: true }, 'A')
      );

      expect(ZplLabel.print(element)).toContain('^FO0,0^FR^AJN,30,30^FDA^FS');
    });
  });

  describe('displayName', () => {
    it('Text로 설정됨', () => {
      expect(Text.displayName).toBe('Text');
    });
  });
});
