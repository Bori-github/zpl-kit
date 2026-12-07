import type { BoxCoreProps } from '@zpl-kit/zpl-core';
import { ZPL_NODE_TYPE } from '../utils';

export type BoxProps = BoxCoreProps;

export const Box = (_props: BoxProps) => <span />;

Box.displayName = 'Box';
Box[ZPL_NODE_TYPE] = 'box';
