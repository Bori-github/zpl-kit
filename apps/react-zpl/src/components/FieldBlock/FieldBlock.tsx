import type { ChildLabelNode } from '@zpl-kit/zpl-core';
import { ZPL_TO_NODE } from '../../shared/nodeType';
import { toText } from '../../shared/toText';
import type { FieldBlockProps } from './types';

export const FieldBlock = ({ children }: FieldBlockProps) => <span>{children}</span>;

FieldBlock.displayName = 'FieldBlock';

const toNode = ({ children, ...rest }: FieldBlockProps): ChildLabelNode => ({
  type: 'fieldBlock',
  props: { text: toText('FieldBlock', children), ...rest },
});
FieldBlock[ZPL_TO_NODE] = toNode;
