import type { COLOR } from '../../shared/constants';
import type { FieldStartProps, ObjectValues } from '../../shared/types';

export interface CircleCoreProps extends FieldStartProps {
  diameter: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}
