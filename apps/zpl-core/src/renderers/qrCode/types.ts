import type { FieldStartProps } from '../../shared/types';

/** ZPL `^BQ`의 `d`(에러 정정). `^FD` QR 데이터 첫 문자와 반드시 일치해야 함 */
export type QrErrorCorrection = 'H' | 'Q' | 'M' | 'L';

export interface QrCodeCoreProps extends FieldStartProps {
  text: string;
  model?: 1 | 2;
  magnification?: number;
  errorCorrectionLevel?: QrErrorCorrection;
  maskValue?: number;
}
