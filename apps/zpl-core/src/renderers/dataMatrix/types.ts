import type { ORIENTATION } from '../../shared/constants';
import type { FieldStartProps, ObjectValues } from '../../shared/types';

export interface DataMatrixCoreProps extends FieldStartProps {
  text: string;
  /** 모듈(정사각형 칸) 한 변의 도트 수 */
  moduleSize?: number;
  fieldOrientation?: ObjectValues<typeof ORIENTATION>;
}
