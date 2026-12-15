import type { COLOR } from '../../shared/constants';
import type { FieldStartProps, ObjectValues } from '../../shared/types';
import type { DIAGONAL_ORIENTATION } from './constants';

export interface DiagonalLineCoreProps extends FieldStartProps {
  width: number;
  height: number;
  orientation?: ObjectValues<typeof DIAGONAL_ORIENTATION>;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}
