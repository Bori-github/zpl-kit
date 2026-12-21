import type { ReactElement } from 'react';
import { registerToNode } from '../../shared/toNode';
import { toText } from '../../shared/toText';
import type { Ean13Props } from './types';

export const Ean13 = ({ children }: Ean13Props): ReactElement => <span>{children}</span>;

Ean13.displayName = 'Ean13';

registerToNode(Ean13, ({ children, ...rest }) => ({
  type: 'ean13',
  props: { text: toText(Ean13.displayName, children), ...rest },
}));
