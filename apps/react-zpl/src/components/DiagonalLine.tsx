import type { DiagonalLineCoreProps } from '@zpl-kit/zpl-core';
import { ZPL_NODE_TYPE } from '../utils';

export type DiagonalLineProps = DiagonalLineCoreProps;

export const DiagonalLine = (_props: DiagonalLineProps) => <span />;

DiagonalLine.displayName = 'DiagonalLine';
DiagonalLine[ZPL_NODE_TYPE] = 'diagonalLine';
