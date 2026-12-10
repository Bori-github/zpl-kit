import { defineCommand } from '../../shared/commands/base';
import { COLOR } from '../../shared/constants';
import type { ObjectValues } from '../../shared/types';

interface GraphicEllipseParams {
  width: number;
  height: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}

export const graphicEllipse = defineCommand<GraphicEllipseParams>(
  ({ width, height, thickness = 1, lineColor = COLOR.BLACK }) =>
    `^GE${width},${height},${thickness},${lineColor}^FS`
);
