import { describe, expect, it } from 'vitest';
import { renderText } from '@zpl-kit/zpl-core';
import { Text } from '@zpl-kit/react-zpl';
import { defaultLabelContext } from './fixtures/context';

describe('Text', () => {
  describe('renderText', () => {
    it('fieldOrigin, fieldOrientation 지정 시 올바른 ZPL 생성', () => {
      expect(
        renderText(
          { text: 'A', fieldOriginX: 10, fieldOriginY: 20, fieldOrientation: 'R' },
          defaultLabelContext
        )
      ).toBe('^FO10,20^AJR,30,30^FDA^FS');
    });

    it('fontInherit false 시 지정한 폰트로 ^A 생성', () => {
      expect(
        renderText(
          { text: 'A', fontInherit: false, fontName: '0', fontWidth: 20, fontHeight: 40 },
          defaultLabelContext
        )
      ).toBe('^FO0,0^A0N,40,20^FDA^FS');
    });
  });

  describe('renderText - 검증', () => {
    it('text가 문자열이 아니면 에러 throw', () => {
      expect(() => renderText({ text: 1 as unknown as string }, defaultLabelContext)).toThrow(
        'renderText: text는 문자열이어야 합니다.'
      );
    });
  });

  describe('displayName', () => {
    it('Text로 설정됨', () => {
      expect(Text.displayName).toBe('Text');
    });
  });
});
