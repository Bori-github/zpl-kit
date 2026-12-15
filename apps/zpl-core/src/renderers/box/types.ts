import type { COLOR } from '../../shared/constants';
import type { FieldStartProps, ObjectValues } from '../../shared/types';

export interface BoxCoreProps extends FieldStartProps {
  width: number;
  height: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
  radius?: number;
}
