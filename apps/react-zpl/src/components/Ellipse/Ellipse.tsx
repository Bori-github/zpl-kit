import { registerToNode } from '../../shared/toNode';
import type { EllipseProps } from './types';

export const Ellipse = (_props: EllipseProps) => <span />;

Ellipse.displayName = 'Ellipse';

registerToNode(Ellipse, (props) => ({ type: 'ellipse', props }));
