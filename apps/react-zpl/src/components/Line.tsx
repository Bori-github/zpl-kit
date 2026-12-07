import type { LineCoreProps } from '@zpl-kit/zpl-core';
import { ZPL_NODE_TYPE } from '../utils';

export type LineProps = LineCoreProps;

export const Line = (_props: LineProps) => <span />;

Line.displayName = 'Line';
Line[ZPL_NODE_TYPE] = 'line';
