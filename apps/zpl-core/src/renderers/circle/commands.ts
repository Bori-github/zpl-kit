import { defineCommand } from '../../shared/commands/base';
import { COLOR } from '../../shared/constants';
import type { ObjectValues } from '../../shared/types';

interface GraphicCircleParams {
  diameter: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}

export const graphicCircle = defineCommand<GraphicCircleParams>(
  ({ diameter, thickness = 1, lineColor = COLOR.BLACK }) =>
    `^GC${diameter},${thickness},${lineColor}^FS`
);
