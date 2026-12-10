import type { ChildLabelNode, EllipseCoreProps } from '@zpl-kit/zpl-core';
import { ZPL_TO_NODE } from '../utils';

export type EllipseProps = EllipseCoreProps;

export const Ellipse = (_props: EllipseProps) => <span />;

Ellipse.displayName = 'Ellipse';

const toNode = (props: EllipseProps): ChildLabelNode => ({ type: 'ellipse', props });
Ellipse[ZPL_TO_NODE] = toNode;
