import type { ORIENTATION } from '../shared/constants';
import type { ObjectValues } from '../shared/types';

export interface LabelCoreProps {
  width: number;
  height: number;
  offsetX?: number;
  offsetY?: number;
  labelOrientation?: ObjectValues<typeof ORIENTATION>;
  encoding?: string[];
  defaultFontName?: string;
  defaultFontWidth?: number;
  defaultFontHeight?: number;
}
