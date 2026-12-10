import { registerToNode } from '../../shared/toNode';
import type { CircleProps } from './types';

export const Circle = (_props: CircleProps) => <span />;

Circle.displayName = 'Circle';

registerToNode(Circle, (props) => ({ type: 'circle', props }));
