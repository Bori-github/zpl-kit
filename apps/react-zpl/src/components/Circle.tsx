import type { CircleCoreProps } from '@zpl-kit/zpl-core';
import { ZPL_NODE_TYPE } from '../utils';

export type CircleProps = CircleCoreProps;

export const Circle = (_props: CircleProps) => <span />;

Circle.displayName = 'Circle';
Circle[ZPL_NODE_TYPE] = 'circle';
