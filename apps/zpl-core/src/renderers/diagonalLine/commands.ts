import { defineCommand } from '../../shared/commands/base';
import { COLOR } from '../../shared/constants';
import type { ObjectValues } from '../../shared/types';
import { DIAGONAL_ORIENTATION } from './constants';

interface GraphicDiagonalParams {
  width: number;
  height: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
  orientation?: ObjectValues<typeof DIAGONAL_ORIENTATION>;
}

export const graphicDiagonal = defineCommand<GraphicDiagonalParams>(
  ({
    width,
    height,
    thickness = 1,
    lineColor = COLOR.BLACK,
    orientation = DIAGONAL_ORIENTATION.RIGHT_DOWN,
  }) => `^GD${width},${height},${thickness},${lineColor},${orientation}^FS`
);
