import type { ChildLabelNode, CircleCoreProps } from '@zpl-kit/zpl-core';
import { ZPL_TO_NODE } from '../utils';

export type CircleProps = CircleCoreProps;

export const Circle = (_props: CircleProps) => <span />;

Circle.displayName = 'Circle';

const toNode = (props: CircleProps): ChildLabelNode => ({ type: 'circle', props });
Circle[ZPL_TO_NODE] = toNode;
