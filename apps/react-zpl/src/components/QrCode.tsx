import { PropsWithChildren } from 'react';

import { ORIENTATION, type ChildLabelNode, type QrErrorCorrection } from '@zpl-kit/zpl-core';
import { ObjectValues } from '../types';
import { toText, ZPL_TO_NODE } from '../utils';

export interface QrCodeProps extends PropsWithChildren {
  fieldOriginX?: number;
  fieldOriginY?: number;
  fieldOrientation?: ObjectValues<typeof ORIENTATION>;
  model?: 1 | 2;
  magnification?: number;
  errorCorrectionLevel?: QrErrorCorrection;
  maskValue?: number;
}

export const QrCode = ({ children }: QrCodeProps) => <span>{children}</span>;

QrCode.displayName = 'QrCode';

const toNode = ({ children, ...rest }: QrCodeProps): ChildLabelNode => ({
  type: 'qrCode',
  props: { text: toText('QrCode', children), ...rest },
});
QrCode[ZPL_TO_NODE] = toNode;
