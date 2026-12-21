import type { ReactElement } from 'react';
import { registerToNode } from '../../shared/toNode';
import type { EllipseProps } from './types';

export const Ellipse = (_props: EllipseProps): ReactElement => <span />;

Ellipse.displayName = 'Ellipse';

registerToNode(Ellipse, (props) => ({ type: 'ellipse', props }));
