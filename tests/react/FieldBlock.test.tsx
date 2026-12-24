import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { FieldBlock, ZplLabel } from '@zpl-kit/react-zpl';

describe('FieldBlock', () => {
  describe('print', () => {
    it('fieldReverse prop을 renderFieldBlock에 전달', () => {
      const element = createElement(
        ZplLabel,
        { width: 400, height: 300 },
        createElement(FieldBlock, { blockWidth: 300, maxLine: 1, fieldReverse: true }, 'A')
      );

      expect(ZplLabel.print(element)).toContain('^FO0,0^FR^AJN,30,30^FB300,1,0,L,0^FDA\\&^FS');
    });
  });

  describe('displayName', () => {
    it('FieldBlock으로 설정됨', () => {
      expect(FieldBlock.displayName).toBe('FieldBlock');
    });
  });
});
