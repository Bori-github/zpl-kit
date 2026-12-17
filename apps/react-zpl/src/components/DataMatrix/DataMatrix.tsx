import { registerToNode } from '../../shared/toNode';
import { toText } from '../../shared/toText';
import type { DataMatrixProps } from './types';

export const DataMatrix = ({ children }: DataMatrixProps) => <span>{children}</span>;

DataMatrix.displayName = 'DataMatrix';

registerToNode(DataMatrix, ({ children, ...rest }) => ({
  type: 'dataMatrix',
  props: { text: toText(DataMatrix.displayName, children), ...rest },
}));
