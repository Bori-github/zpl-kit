import { describe, expect, it } from 'vitest';
import { renderQrCode, renderText } from '@zpl-kit/zpl-core';
import { defaultLabelContext } from './fixtures/context';

describe('^FH(Field Hexadecimal Indicator)', () => {
  it('renderText: 명령 접두 문자(^, ~) 미포함 시 ^FH 미출력', () => {
    expect(renderText({ text: 'ABC_123' }, defaultLabelContext)).toBe(
      '^FO0,0^AJN,30,30^FDABC_123^FS'
    );
  });

  it('renderText: ^, ~, _를 16진수 값(_5E, _7E, _5F)으로 변환', () => {
    expect(renderText({ text: '50%^off~ A_B' }, defaultLabelContext)).toBe(
      '^FO0,0^AJN,30,30^FH^FD50%_5Eoff_7E A_5FB^FS'
    );
  });

  it('renderQrCode: ^FD 데이터의 ^, _를 16진수 값(_5E, _5F)으로 변환', () => {
    expect(renderQrCode({ text: 'https://example.com/?a=1^2_3' }, defaultLabelContext)).toBe(
      '^FO0,0^BQN,2,5,Q,7^FH^FDQA,https://example.com/?a=1_5E2_5F3^FS'
    );
  });
});
