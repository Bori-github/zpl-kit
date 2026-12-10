import type { ChildLabelNode } from '@zpl-kit/zpl-core';
import { ZPL_TO_NODE } from '../../shared/nodeType';
import { toText } from '../../shared/toText';
import type { QrCodeProps } from './types';

export const QrCode = ({ children }: QrCodeProps) => <span>{children}</span>;

QrCode.displayName = 'QrCode';

const toNode = ({ children, ...rest }: QrCodeProps): ChildLabelNode => ({
  type: 'qrCode',
  props: { text: toText('QrCode', children), ...rest },
});
QrCode[ZPL_TO_NODE] = toNode;
