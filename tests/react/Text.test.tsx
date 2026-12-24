import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { Text, ZplLabel } from '@zpl-kit/react-zpl';

describe('Text', () => {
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
