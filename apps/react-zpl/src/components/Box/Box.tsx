import type { ChildLabelNode } from '@zpl-kit/zpl-core';
import { ZPL_TO_NODE } from '../../shared/nodeType';
import type { BoxProps } from './types';

export const Box = (_props: BoxProps) => <span />;

Box.displayName = 'Box';

const toNode = (props: BoxProps): ChildLabelNode => ({ type: 'box', props });
Box[ZPL_TO_NODE] = toNode;
