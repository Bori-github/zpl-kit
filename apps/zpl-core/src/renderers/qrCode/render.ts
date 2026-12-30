import { ORIENTATION } from '../../shared/constants';
import { assertOneOf } from '../../shared/utils/assertValue';
import { escapedFieldData } from '../../shared/utils/escapedFieldData';
import { renderFieldStart } from '../../shared/utils/renderFieldStart';
import { barcodeQR } from './commands';
import { QR_ERROR_CORRECTION_LEVELS } from './constants';
import type { QrCodeCoreProps } from './types';

const ERROR_CORRECTION_LEVELS: readonly string[] = QR_ERROR_CORRECTION_LEVELS;

export function renderQrCode(props: QrCodeCoreProps): string {
  const { text, model = 2, magnification = 5, errorCorrectionLevel = 'Q', maskValue = 7 } = props;

  if (typeof text !== 'string') {
    throw new Error('renderQrCode: text는 문자열이어야 합니다.');
  }
  if (text.length === 0) {
    throw new Error('renderQrCode: text는 빈 문자열일 수 없습니다.');
  }
  assertOneOf(
    'renderQrCode',
    'errorCorrectionLevel',
    errorCorrectionLevel,
    ERROR_CORRECTION_LEVELS
  );

  return (
    renderFieldStart('renderQrCode', props) +
    barcodeQR({
      orientation: ORIENTATION.NO_ROTATION,
      model,
      magnification,
      errorCorrection: errorCorrectionLevel,
      maskValue,
    }) +
    escapedFieldData(`${errorCorrectionLevel}A,${text}`)
  );
}
