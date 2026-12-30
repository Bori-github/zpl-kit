import type { FieldStartProps } from '../../shared/types';
import type { QR_ERROR_CORRECTION_LEVELS } from './constants';

/** ZPL `^BQ`의 `d`(에러 정정). `^FD` QR 데이터 첫 문자와 반드시 일치해야 함 */
export type QrErrorCorrection = (typeof QR_ERROR_CORRECTION_LEVELS)[number];

export interface QrCodeCoreProps extends FieldStartProps {
  text: string;
  model?: 1 | 2;
  magnification?: number;
  errorCorrectionLevel?: QrErrorCorrection;
  maskValue?: number;
}
