import { describe, it, expect } from 'vitest';
import { Ellipse } from '@zpl-kit/react-zpl';

describe('Ellipse', () => {
  describe('displayName', () => {
    it('Ellipse로 설정됨', () => {
      expect(Ellipse.displayName).toBe('Ellipse');
    });
  });
});
