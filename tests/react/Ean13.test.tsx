import { describe, expect, it } from 'vitest';
import { Ean13 } from '@zpl-kit/react-zpl';

describe('Ean13', () => {
  describe('displayName', () => {
    it('Ean13으로 설정됨', () => {
      expect(Ean13.displayName).toBe('Ean13');
    });
  });
});
