import type { ChildLabelNode, LineCoreProps } from '@zpl-kit/zpl-core';
import { ZPL_TO_NODE } from '../utils';

export type LineProps = LineCoreProps;

export const Line = (_props: LineProps) => <span />;

Line.displayName = 'Line';

const toNode = (props: LineProps): ChildLabelNode => ({ type: 'line', props });
Line[ZPL_TO_NODE] = toNode;
