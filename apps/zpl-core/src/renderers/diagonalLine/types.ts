import type { COLOR } from '../../shared/constants';
import type { ObjectValues } from '../../shared/types';
import type { DIAGONAL_ORIENTATION } from './constants';

export interface DiagonalLineCoreProps {
  width: number;
  height: number;
  orientation?: ObjectValues<typeof DIAGONAL_ORIENTATION>;
  fieldOriginX?: number;
  fieldOriginY?: number;
  fieldReverse?: boolean;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}
