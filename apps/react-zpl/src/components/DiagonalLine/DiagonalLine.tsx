import { registerToNode } from '../../shared/toNode';
import type { DiagonalLineProps } from './types';

export const DiagonalLine = (_props: DiagonalLineProps) => <span />;

DiagonalLine.displayName = 'DiagonalLine';

registerToNode(DiagonalLine, (props) => ({ type: 'diagonalLine', props }));
