import type { EllipseCoreProps } from '@zpl-kit/zpl-core';
import { ZPL_NODE_TYPE } from '../utils';

export type EllipseProps = EllipseCoreProps;

export const Ellipse = (_props: EllipseProps) => <span />;

Ellipse.displayName = 'Ellipse';
Ellipse[ZPL_NODE_TYPE] = 'ellipse';
