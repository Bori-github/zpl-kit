import { defineCommand } from './base';

import { COLOR } from '../constants';
import type { ObjectValues } from '../types';

interface GraphicBoxParams {
  width: number;
  height: number;
  borderThickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
  radius?: number;
}

export const graphicBox = defineCommand<GraphicBoxParams>(
  ({ width, height, borderThickness = 1, lineColor = COLOR.BLACK, radius = 0 }) =>
    `^GB${width},${height},${borderThickness},${lineColor},${radius}^FS`
);
