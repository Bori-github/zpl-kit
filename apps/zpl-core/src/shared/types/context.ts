import type { ObjectValues } from './common';
import type { ORIENTATION } from '../constants';

export interface ZplElementContext {
  labelOrientation: ObjectValues<typeof ORIENTATION>;
  defaultFontName: string;
  defaultFontWidth: number;
  defaultFontHeight: number;
}
