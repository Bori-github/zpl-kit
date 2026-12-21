import type { ReactElement } from 'react';
import { registerToNode } from '../../shared/toNode';
import type { BoxProps } from './types';

export const Box = (_props: BoxProps): ReactElement => <span />;

Box.displayName = 'Box';

registerToNode(Box, (props) => ({ type: 'box', props }));
