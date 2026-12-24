import { describe, it, expect } from 'vitest';
import { Circle } from '@zpl-kit/react-zpl';

describe('Circle', () => {
  describe('displayName', () => {
    it('Circle로 설정됨', () => {
      expect(Circle.displayName).toBe('Circle');
    });
  });
});
