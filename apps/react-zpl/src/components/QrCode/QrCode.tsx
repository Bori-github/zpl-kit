import type { ReactElement } from 'react';
import { registerToNode } from '../../shared/toNode';
import { toText } from '../../shared/toText';
import type { QrCodeProps } from './types';

export const QrCode = ({ children }: QrCodeProps): ReactElement => <span>{children}</span>;

QrCode.displayName = 'QrCode';

registerToNode(QrCode, ({ children, ...rest }) => ({
  type: 'qrCode',
  props: { text: toText(QrCode.displayName, children), ...rest },
}));
