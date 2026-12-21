import type { ReactElement } from 'react';
import { registerToNode } from '../../shared/toNode';
import type { LineProps } from './types';

export const Line = (_props: LineProps): ReactElement => <span />;

Line.displayName = 'Line';

registerToNode(Line, (props) => ({ type: 'line', props }));
