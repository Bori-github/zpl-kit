import { ZplElementContext } from '../../shared/types';
import { renderFieldOrigin } from '../../shared/utils/renderFieldOrigin';
import { escapedFieldData } from '../../shared/utils/escapedFieldData';
import { barcodeQR } from './commands';
import { QrCodeCoreProps } from './types';

export function renderQrCode(props: QrCodeCoreProps, context: ZplElementContext): string {
  const {
    text,
    fieldOriginX = 0,
    fieldOriginY = 0,
    fieldOrientation,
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

  const orientation = fieldOrientation ?? context.labelOrientation;

  return (
    renderFieldOrigin('renderQrCode', fieldOriginX, fieldOriginY) +
    barcodeQR({
      orientation,
      model,
      magnification,
      errorCorrection: errorCorrectionLevel,
      maskValue,
    }) +
    escapedFieldData(`${errorCorrectionLevel}A,${text}`)
  );
}
