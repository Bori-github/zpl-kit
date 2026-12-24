import { describe, it, expect } from 'vitest';
import { Line } from '@zpl-kit/react-zpl';

describe('Line', () => {
  describe('displayName', () => {
    it('Line으로 설정됨', () => {
      expect(Line.displayName).toBe('Line');
    });
  });
});
