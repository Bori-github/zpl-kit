import { describe, expect, it } from 'vitest';
import { renderComment } from '@zpl-kit/zpl-core';

describe('Comment', () => {
  describe('renderComment', () => {
    it('^FX, ^FS 순서로 ZPL 생성', () => {
      expect(renderComment({ text: 'Row1 box' })).toBe('^FXRow1 box^FS');
    });
  });

  describe('renderComment - 검증', () => {
    it.each([
      { label: '^ 포함', text: 'a^FDb' },
      { label: '~ 포함', text: 'a~JAb' },
    ])('text가 $label이면 에러 throw', ({ text }) => {
      expect(() => renderComment({ text })).toThrow(
        `renderComment: text는 ^, ~를 포함하지 않는 문자열이어야 합니다. (text=${text})`
      );
    });

    it('text가 빈 문자열이면 에러 throw', () => {
      expect(() => renderComment({ text: '' })).toThrow(
        'renderComment: text는 빈 문자열일 수 없습니다.'
      );
    });

    it('text가 문자열이 아니면 에러 throw', () => {
      expect(() => renderComment({ text: 1 as unknown as string })).toThrow(
        'renderComment: text는 ^, ~를 포함하지 않는 문자열이어야 합니다. (text=1)'
      );
    });
  });
});
