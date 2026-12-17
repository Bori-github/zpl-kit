import type { ORIENTATION } from '../../shared/constants';
import type { FieldStartProps, ObjectValues } from '../../shared/types';

export interface Ean13CoreProps extends FieldStartProps {
  /** 숫자 12자리. 13번째 확인 숫자는 프린터가 계산해 추가 */
  text: string;
  /** 생략 시 `^BY` 높이를 따라 앞 필드에 따라 달라지므로 필수 */
  height: number;
  moduleWidth?: number;
  fieldOrientation?: ObjectValues<typeof ORIENTATION>;
  interpretationLine?: boolean;
  interpretationLineAbove?: boolean;
}
