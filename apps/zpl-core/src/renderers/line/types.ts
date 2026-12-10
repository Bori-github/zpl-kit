import { COLOR } from '../../shared/constants';
import { ObjectValues } from '../../shared/types';

export interface LineCoreProps {
  direction: 'horizontal' | 'vertical';
  length: number;
  fieldOriginX?: number;
  fieldOriginY?: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}
