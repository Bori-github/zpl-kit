import {
  barcodeQR,
  fieldData,
  fieldHexIndicator,
  fieldOrigin,
  type QrErrorCorrection,
} from '../commands';
import { ORIENTATION } from '../constants';
import { ObjectValues, ZplElementContext } from '../types';
import { toFieldHex } from '../utils/toFieldHex';

export interface QrCodeCoreProps {
  text: string;
  fieldOriginX?: number;
  fieldOriginY?: number;
  fieldOrientation?: ObjectValues<typeof ORIENTATION>;
  model?: 1 | 2;
  magnification?: number;
  errorCorrectionLevel?: QrErrorCorrection;
  maskValue?: number;
}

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

  const output: string[] = [];

  output.push(fieldOrigin({ offsetX: fieldOriginX, offsetY: fieldOriginY }));
  output.push(
    barcodeQR({
      orientation,
      model,
      magnification,
      errorCorrection: errorCorrectionLevel,
      maskValue,
    })
  );
  const qrData = `${errorCorrectionLevel}A,${text}`;
  const hexData = toFieldHex(qrData);
  if (hexData !== undefined) output.push(fieldHexIndicator());
  output.push(fieldData(hexData ?? qrData));

  return output.join('');
}
