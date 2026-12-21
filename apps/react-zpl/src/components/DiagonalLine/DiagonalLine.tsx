import type { ReactElement } from 'react';
import { registerToNode } from '../../shared/toNode';
import type { DiagonalLineProps } from './types';

export const DiagonalLine = (_props: DiagonalLineProps): ReactElement => <span />;

DiagonalLine.displayName = 'DiagonalLine';

registerToNode(DiagonalLine, (props) => ({ type: 'diagonalLine', props }));
