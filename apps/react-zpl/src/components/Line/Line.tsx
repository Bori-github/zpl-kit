import type { ChildLabelNode } from '@zpl-kit/zpl-core';
import { ZPL_TO_NODE } from '../../shared/nodeType';
import type { LineProps } from './types';

export const Line = (_props: LineProps) => <span />;

Line.displayName = 'Line';

const toNode = (props: LineProps): ChildLabelNode => ({ type: 'line', props });
Line[ZPL_TO_NODE] = toNode;
