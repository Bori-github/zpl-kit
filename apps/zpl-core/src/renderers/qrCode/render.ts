import { ORIENTATION } from '../../shared/constants';
import { ZplElementContext } from '../../shared/types';
import { renderFieldOrigin } from '../../shared/utils/renderFieldOrigin';
import { escapedFieldData } from '../../shared/utils/escapedFieldData';
import { barcodeQR } from './commands';
import { QrCodeCoreProps } from './types';

export function renderQrCode(props: QrCodeCoreProps, _context: ZplElementContext): string {
  const {
    text,
    fieldOriginX = 0,
    fieldOriginY = 0,
    model = 2,
    magnification = 5,
    errorCorrectionLevel = 'Q',
    maskValue = 7,
  } = props;

  if (typeof text !== 'string') {
    throw new Error('renderQrCode: text는 문자열이어야 합니다.');
  }
  if (text.length === 0) {
    throw new Error('renderQrCode: text는 빈 문자열일 수 없습니다.');
  }

  return (
    renderFieldOrigin('renderQrCode', fieldOriginX, fieldOriginY) +
    // ^BQ 방향은 N만 허용 (Zebra 매뉴얼)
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
