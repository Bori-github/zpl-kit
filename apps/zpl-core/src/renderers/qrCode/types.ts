import { ORIENTATION } from '../../shared/constants';
import { ObjectValues } from '../../shared/types';

/** ZPL `^BQ`의 `d`(에러 정정). `^FD` QR 데이터 첫 문자와 반드시 일치해야 함 */
export type QrErrorCorrection = 'H' | 'Q' | 'M' | 'L';

export interface QrCodeCoreProps {
  text: string;
  fieldOriginX?: number;
  fieldOriginY?: number;
  /** @deprecated `^BQ`는 회전 미지원 */
  fieldOrientation?: ObjectValues<typeof ORIENTATION>;
  model?: 1 | 2;
  magnification?: number;
  errorCorrectionLevel?: QrErrorCorrection;
  maskValue?: number;
}
