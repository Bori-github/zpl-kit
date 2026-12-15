import { ORIENTATION } from '../../shared/constants';
import { escapedFieldData } from '../../shared/utils/escapedFieldData';
import { renderFieldStart } from '../../shared/utils/renderFieldStart';
import { barcodeQR } from './commands';
import type { QrCodeCoreProps } from './types';

export function renderQrCode(props: QrCodeCoreProps): string {
  const { text, model = 2, magnification = 5, errorCorrectionLevel = 'Q', maskValue = 7 } = props;

  if (typeof text !== 'string') {
    throw new Error('renderQrCode: text는 문자열이어야 합니다.');
  }
  if (text.length === 0) {
    throw new Error('renderQrCode: text는 빈 문자열일 수 없습니다.');
  }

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
