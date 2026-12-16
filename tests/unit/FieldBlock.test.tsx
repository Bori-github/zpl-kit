import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { renderFieldBlock } from '@zpl-kit/zpl-core';
import { FieldBlock, ZplLabel } from '@zpl-kit/react-zpl';
import { defaultLabelContext } from './fixtures/context';

describe('FieldBlock', () => {
  describe('renderFieldBlock', () => {
    it('^FO, ^A, ^FB, ^FD 순서로 ZPL 생성', () => {
      expect(
        renderFieldBlock(
          {
            text: '상품명',
            fieldOriginX: 10,
            fieldOriginY: 20,
            blockWidth: 300,
            maxLine: 2,
            lineSpacing: 5,
            align: 'C',
            indent: 10,
          },
          defaultLabelContext
        )
      ).toBe('^FO10,20^AJN,30,30^FB300,2,5,C,10^FD상품명\\&^FS');
    });

    it('lineSpacing, align, indent를 생략하면 기본값 0, L, 0', () => {
      expect(
        renderFieldBlock({ text: 'A', blockWidth: 300, maxLine: 2 }, defaultLabelContext)
      ).toBe('^FO0,0^AJN,30,30^FB300,2,0,L,0^FDA\\&^FS');
    });

    it('줄바꿈 문자(\\n, \\r\\n, \\r)를 \\&로 변환하고 끝에 \\& 추가', () => {
      expect(
        renderFieldBlock({ text: 'A\nB\r\nC\rD', blockWidth: 300, maxLine: 4 }, defaultLabelContext)
      ).toBe('^FO0,0^AJN,30,30^FB300,4,0,L,0^FDA\\&B\\&C\\&D\\&^FS');
    });

    it('\\를 \\\\로 이스케이프해 줄바꿈(\\&)으로 해석되지 않게 함', () => {
      expect(
        renderFieldBlock({ text: 'R\\&D C:\\', blockWidth: 300, maxLine: 1 }, defaultLabelContext)
      ).toBe('^FO0,0^AJN,30,30^FB300,1,0,L,0^FDR\\\\&D C:\\\\\\&^FS');
    });

    it('^를 포함하면 ^FB 다음에 ^FH 출력', () => {
      expect(
        renderFieldBlock({ text: 'A^B\nC', blockWidth: 300, maxLine: 2 }, defaultLabelContext)
      ).toBe('^FO0,0^AJN,30,30^FB300,2,0,L,0^FH^FDA_5EB\\&C\\&^FS');
    });

    it('fieldReverse가 true이면 ^FO 다음에 ^FR 출력', () => {
      expect(
        renderFieldBlock(
          { text: 'A', blockWidth: 300, maxLine: 1, fieldReverse: true },
          defaultLabelContext
        )
      ).toBe('^FO0,0^FR^AJN,30,30^FB300,1,0,L,0^FDA\\&^FS');
    });
  });

  describe('renderFieldBlock - 검증', () => {
    it('text가 문자열이 아니면 에러 throw', () => {
      expect(() =>
        renderFieldBlock(
          { text: 1 as unknown as string, blockWidth: 300, maxLine: 2 },
          defaultLabelContext
        )
      ).toThrow('renderFieldBlock: text는 문자열이어야 합니다.');
    });

    it('text가 빈 문자열이면 에러 throw', () => {
      expect(() =>
        renderFieldBlock({ text: '', blockWidth: 300, maxLine: 1 }, defaultLabelContext)
      ).toThrow('renderFieldBlock: text는 빈 문자열일 수 없습니다.');
    });

    it('blockWidth가 1 미만이거나 NaN이면 에러 throw', () => {
      expect(() =>
        renderFieldBlock({ text: 'A', blockWidth: 0, maxLine: 1 }, defaultLabelContext)
      ).toThrow('renderFieldBlock: blockWidth는 1 이상이어야 합니다. (blockWidth=0)');
      expect(() =>
        renderFieldBlock({ text: 'A', blockWidth: NaN, maxLine: 1 }, defaultLabelContext)
      ).toThrow('renderFieldBlock: blockWidth는 1 이상이어야 합니다. (blockWidth=NaN)');
    });

    it('maxLine, lineSpacing, indent가 범위 밖이면 에러 throw', () => {
      const base = { text: 'A', blockWidth: 300, maxLine: 1 };
      expect(() => renderFieldBlock({ ...base, maxLine: 0 }, defaultLabelContext)).toThrow(
        'renderFieldBlock: maxLine는 1~9999 사이여야 합니다. (maxLine=0)'
      );
      expect(() => renderFieldBlock({ ...base, lineSpacing: 10000 }, defaultLabelContext)).toThrow(
        'renderFieldBlock: lineSpacing는 -9999~9999 사이여야 합니다. (lineSpacing=10000)'
      );
      expect(() => renderFieldBlock({ ...base, indent: -1 }, defaultLabelContext)).toThrow(
        'renderFieldBlock: indent는 0~9999 사이여야 합니다. (indent=-1)'
      );
    });

    it('fieldOriginY, fontWidth가 범위 밖이면 에러 throw', () => {
      const base = { text: 'A', blockWidth: 300, maxLine: 1 };
      expect(() => renderFieldBlock({ ...base, fieldOriginY: NaN }, defaultLabelContext)).toThrow(
        'renderFieldBlock: fieldOriginY는 0~32000 사이여야 합니다. (fieldOriginY=NaN)'
      );
      expect(() =>
        renderFieldBlock(
          { ...base, fontInherit: false, fontName: '0', fontWidth: Infinity, fontHeight: 30 },
          defaultLabelContext
        )
      ).toThrow('renderFieldBlock: fontWidth는 0~32000 사이여야 합니다. (fontWidth=Infinity)');
    });
  });

  describe('print', () => {
    it('문자열, 숫자 자식을 결합하고 줄바꿈 문자를 \\&로 변환', () => {
      const element = createElement(
        ZplLabel,
        { width: 400, height: 300 },
        createElement(FieldBlock, { blockWidth: 300, maxLine: 2 }, '수량\n', 5)
      );

      expect(ZplLabel.print(element)).toContain('^FO0,0^AJN,30,30^FB300,2,0,L,0^FD수량\\&5\\&^FS');
    });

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
