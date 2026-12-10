import type { ChildLabelNode } from '@zpl-kit/zpl-core';
import { ZPL_TO_NODE } from '../../shared/nodeType';
import type { EllipseProps } from './types';

export const Ellipse = (_props: EllipseProps) => <span />;

Ellipse.displayName = 'Ellipse';

const toNode = (props: EllipseProps): ChildLabelNode => ({ type: 'ellipse', props });
Ellipse[ZPL_TO_NODE] = toNode;
