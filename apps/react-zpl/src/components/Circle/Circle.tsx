import type { ReactElement } from 'react';
import { registerToNode } from '../../shared/toNode';
import type { CircleProps } from './types';

export const Circle = (_props: CircleProps): ReactElement => <span />;

Circle.displayName = 'Circle';

registerToNode(Circle, (props) => ({ type: 'circle', props }));
