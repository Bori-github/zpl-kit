import type { ChildLabelNode } from '@zpl-kit/zpl-core';
import { ZPL_TO_NODE } from '../../shared/nodeType';
import { toText } from '../../shared/toText';
import type { TextProps } from './types';

export const Text = ({ children }: TextProps) => {
  return <span>{children}</span>;
};

Text.displayName = 'Text';

const toNode = ({ children, ...rest }: TextProps): ChildLabelNode => ({
  type: 'text',
  props: { text: toText('Text', children), ...rest },
});
Text[ZPL_TO_NODE] = toNode;
