import { describe, expect, it } from 'vitest';
import { QrCode } from '@zpl-kit/react-zpl';

describe('QrCode', () => {
  describe('displayName', () => {
    it('QrCode로 설정됨', () => {
      expect(QrCode.displayName).toBe('QrCode');
    });
  });
});
