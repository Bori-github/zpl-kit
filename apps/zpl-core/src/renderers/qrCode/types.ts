import { ORIENTATION } from '../../shared/constants';
import { ObjectValues } from '../../shared/types';
import { type QrErrorCorrection } from './commands';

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
