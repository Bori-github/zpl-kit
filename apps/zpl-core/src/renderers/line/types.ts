import type { COLOR } from '../../shared/constants';
import type { ObjectValues } from '../../shared/types';

export interface LineCoreProps {
  direction: 'horizontal' | 'vertical';
  length: number;
  fieldOriginX?: number;
  fieldOriginY?: number;
  fieldReverse?: boolean;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}
