import { registerToNode } from '../../shared/toNode';
import type { BoxProps } from './types';

export const Box = (_props: BoxProps) => <span />;

Box.displayName = 'Box';

registerToNode(Box, (props) => ({ type: 'box', props }));
