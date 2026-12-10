import { COLOR } from '../../shared/constants';
import { ObjectValues } from '../../shared/types';
import { DIAGONAL_ORIENTATION } from './constants';

export interface DiagonalLineCoreProps {
  width: number;
  height: number;
  orientation?: ObjectValues<typeof DIAGONAL_ORIENTATION>;
  fieldOriginX?: number;
  fieldOriginY?: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}
