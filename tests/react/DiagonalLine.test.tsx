import { describe, it, expect } from 'vitest';
import { DiagonalLine } from '@zpl-kit/react-zpl';

describe('DiagonalLine', () => {
  describe('displayName', () => {
    it('DiagonalLine으로 설정됨', () => {
      expect(DiagonalLine.displayName).toBe('DiagonalLine');
    });
  });
});
