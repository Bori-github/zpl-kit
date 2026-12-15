import type { COLOR } from '../../shared/constants';
import type { FieldStartProps, ObjectValues } from '../../shared/types';

export interface LineCoreProps extends FieldStartProps {
  direction: 'horizontal' | 'vertical';
  length: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}
