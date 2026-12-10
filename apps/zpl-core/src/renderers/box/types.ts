import { COLOR } from '../../shared/constants';
import { ObjectValues } from '../../shared/types';

export interface BoxCoreProps {
  width: number;
  height: number;
  fieldOriginX?: number;
  fieldOriginY?: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
  radius?: number;
}
