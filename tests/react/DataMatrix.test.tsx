import { describe, expect, it } from 'vitest';
import { DataMatrix } from '@zpl-kit/react-zpl';

describe('DataMatrix', () => {
  describe('displayName', () => {
    it('DataMatrix로 설정됨', () => {
      expect(DataMatrix.displayName).toBe('DataMatrix');
    });
  });
});
