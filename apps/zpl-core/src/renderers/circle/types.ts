import type { COLOR } from '../../shared/constants';
import type { ObjectValues } from '../../shared/types';

export interface CircleCoreProps {
  diameter: number;
  fieldOriginX?: number;
  fieldOriginY?: number;
  fieldReverse?: boolean;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}
