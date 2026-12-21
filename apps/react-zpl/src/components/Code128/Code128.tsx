import type { ReactElement } from 'react';
import { registerToNode } from '../../shared/toNode';
import { toText } from '../../shared/toText';
import type { Code128Props } from './types';

export const Code128 = ({ children }: Code128Props): ReactElement => <span>{children}</span>;

Code128.displayName = 'Code128';

registerToNode(Code128, ({ children, ...rest }) => ({
  type: 'code128',
  props: { text: toText(Code128.displayName, children), ...rest },
}));
