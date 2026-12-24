import { describe, expect, it } from 'vitest';
import { Code128 } from '@zpl-kit/react-zpl';

describe('Code128', () => {
  describe('displayName', () => {
    it('Code128로 설정됨', () => {
      expect(Code128.displayName).toBe('Code128');
    });
  });
});
