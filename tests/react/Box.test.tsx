import { describe, expect, it } from 'vitest';
import { Box } from '@zpl-kit/react-zpl';

describe('Box', () => {
  describe('displayName', () => {
    it('Box로 설정됨', () => {
      expect(Box.displayName).toBe('Box');
    });
  });
});
