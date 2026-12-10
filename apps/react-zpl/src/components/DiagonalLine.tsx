import type { ChildLabelNode, DiagonalLineCoreProps } from '@zpl-kit/zpl-core';
import { ZPL_TO_NODE } from '../utils';

export type DiagonalLineProps = DiagonalLineCoreProps;

export const DiagonalLine = (_props: DiagonalLineProps) => <span />;

DiagonalLine.displayName = 'DiagonalLine';

const toNode = (props: DiagonalLineProps): ChildLabelNode => ({ type: 'diagonalLine', props });
DiagonalLine[ZPL_TO_NODE] = toNode;
