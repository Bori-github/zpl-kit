import type { COLOR } from '../../shared/constants';
import type { FieldStartProps, ObjectValues } from '../../shared/types';
import type { LINE_DIRECTIONS } from './constants';

export interface LineCoreProps extends FieldStartProps {
  direction: (typeof LINE_DIRECTIONS)[number];
  length: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}
