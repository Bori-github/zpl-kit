import type { ChildLabelNode, FieldBlockCoreProps } from '@zpl-kit/zpl-core';
import { TextProps } from './Text';
import { toText, ZPL_TO_NODE } from '../utils';

export type FieldBlockProps = TextProps &
  Pick<FieldBlockCoreProps, 'blockWidth' | 'maxLine' | 'lineSpacing' | 'align' | 'indent'>;

export const FieldBlock = ({ children }: FieldBlockProps) => <span>{children}</span>;

FieldBlock.displayName = 'FieldBlock';

const toNode = ({ children, ...rest }: FieldBlockProps): ChildLabelNode => ({
  type: 'fieldBlock',
  props: { text: toText('FieldBlock', children), ...rest },
});
FieldBlock[ZPL_TO_NODE] = toNode;
