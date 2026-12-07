import type { FieldBlockCoreProps } from '@zpl-kit/zpl-core';
import { TextProps } from './Text';
import { ZPL_NODE_TYPE } from '../utils';

export type FieldBlockProps = TextProps &
  Pick<FieldBlockCoreProps, 'blockWidth' | 'maxLine' | 'lineSpacing' | 'align' | 'indent'>;

export const FieldBlock = ({ children }: FieldBlockProps) => <span>{children}</span>;

FieldBlock.displayName = 'FieldBlock';
FieldBlock[ZPL_NODE_TYPE] = 'fieldBlock';
