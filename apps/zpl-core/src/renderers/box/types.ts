import type { COLOR } from '../../shared/constants';
import type { ObjectValues } from '../../shared/types';

export interface BoxCoreProps {
  width: number;
  height: number;
  fieldOriginX?: number;
  fieldOriginY?: number;
  fieldReverse?: boolean;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
  radius?: number;
}
