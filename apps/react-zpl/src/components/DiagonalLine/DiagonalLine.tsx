import type { ChildLabelNode } from '@zpl-kit/zpl-core';
import { ZPL_TO_NODE } from '../../shared/nodeType';
import type { DiagonalLineProps } from './types';

export const DiagonalLine = (_props: DiagonalLineProps) => <span />;

DiagonalLine.displayName = 'DiagonalLine';

const toNode = (props: DiagonalLineProps): ChildLabelNode => ({ type: 'diagonalLine', props });
DiagonalLine[ZPL_TO_NODE] = toNode;
