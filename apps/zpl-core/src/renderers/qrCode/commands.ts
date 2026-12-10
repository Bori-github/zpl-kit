import { defineCommand } from '../../shared/commands/base';
import type { ORIENTATION } from '../../shared/constants';
import { isInRange } from '../../shared/utils/assertInRange';
import type { QrErrorCorrection } from './types';

export interface BarcodeQRParams {
  /** `^BQ`는 회전 미지원. Zebra 매뉴얼 기준 N만 허용 */
  orientation: typeof ORIENTATION.NO_ROTATION;
  model: 1 | 2;
  magnification: number;
  errorCorrection: QrErrorCorrection;
  maskValue: number;
}

const MIN_MAGNIFICATION = 1;
const MAX_MAGNIFICATION = 100;

/**
 * ZPL `^BQ` — QR 코드 필드 명령. `^FD`/`^FS`는 포함하지 않으며 `fieldData`와 함께 사용해야 함.
 *
 * @see https://docs.zebra.com/us/en/printers/software/zpl-pg/c-zpl-zpl-commands/r-zpl-bq.html
 */
export const barcodeQR = defineCommand<BarcodeQRParams>((params) => {
  const { orientation, model, magnification, errorCorrection, maskValue } = params;

  if (!isInRange(magnification, MIN_MAGNIFICATION, MAX_MAGNIFICATION)) {
    throw new Error(
      `barcodeQR: magnification은 ${MIN_MAGNIFICATION}~${MAX_MAGNIFICATION}이어야 합니다. (magnification=${magnification})`
    );
  }
  if (!Number.isInteger(maskValue) || maskValue < 0 || maskValue > 7) {
    throw new Error(`barcodeQR: maskValue는 0~7 정수여야 합니다. (maskValue=${maskValue})`);
  }
  if (model !== 1 && model !== 2) {
    throw new Error(`barcodeQR: model은 1 또는 2여야 합니다. (model=${model})`);
  }

  return `^BQ${orientation},${model},${magnification},${errorCorrection},${maskValue}`;
});
