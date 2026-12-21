import type { ReactElement } from 'react';
import { registerToNode } from '../../shared/toNode';
import { toText } from '../../shared/toText';
import type { FieldBlockProps } from './types';

export const FieldBlock = ({ children }: FieldBlockProps): ReactElement => <span>{children}</span>;

FieldBlock.displayName = 'FieldBlock';

registerToNode(FieldBlock, ({ children, ...rest }) => ({
  type: 'fieldBlock',
  props: { text: toText(FieldBlock.displayName, children), ...rest },
}));
