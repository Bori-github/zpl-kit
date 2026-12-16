import { describe, expect, it } from 'vitest';
import { renderQrCode } from '@zpl-kit/zpl-core';
import { QrCode } from '@zpl-kit/react-zpl';

describe('QrCode', () => {
  describe('renderQrCode', () => {
    it('^FO, ^BQ, ^FD 순서로 ZPL 생성', () => {
      expect(
        renderQrCode({
          text: 'https://example.com',
          fieldOriginX: 40,
          fieldOriginY: 60,
          magnification: 4,
        })
      ).toBe('^FO40,60^BQN,2,4,Q,7^FDQA,https://example.com^FS');
    });

    it('errorCorrectionLevel을 ^BQ와 ^FD 첫 문자에 반영', () => {
      const zpl = renderQrCode({ text: 'x', magnification: 2, errorCorrectionLevel: 'M' });
      expect(zpl).toContain('^BQN,2,2,M,7');
      expect(zpl).toContain('^FDMA,x');
    });

    it('fieldReverse가 true이면 ^FO 다음에 ^FR 출력', () => {
      expect(renderQrCode({ text: 'x', fieldReverse: true })).toBe(
        '^FO0,0^FR^BQN,2,5,Q,7^FDQA,x^FS'
      );
    });
  });

  describe('renderQrCode - 검증', () => {
    it('text가 빈 문자열이면 에러 throw', () => {
      expect(() => renderQrCode({ text: '' })).toThrow('text는 빈 문자열일 수 없습니다');
    });

    it('fieldReverse가 boolean이 아니면 에러 throw', () => {
      expect(() => renderQrCode({ text: 'x', fieldReverse: 1 as unknown as boolean })).toThrow(
        'renderQrCode: fieldReverse는 boolean이어야 합니다. (fieldReverse=1)'
      );
    });
  });

  describe('displayName', () => {
    it('QrCode로 설정됨', () => {
      expect(QrCode.displayName).toBe('QrCode');
    });
  });
});
