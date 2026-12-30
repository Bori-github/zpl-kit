import type { ORIENTATION } from '../../shared/constants';
import type { FieldStartProps, ObjectValues } from '../../shared/types';
import type { CODE128_MODES } from './constants';

export type Code128Mode = (typeof CODE128_MODES)[number];

export interface Code128CoreProps extends FieldStartProps {
  /** `>`로 시작하는 2글자는 서브셋 전환 코드로 해석됨(예: `>;` 서브셋 C, `>8` FNC1). `mode`가 `'A'`이면 `>`도 문자로 인쇄. `'U'`이면 숫자 19자리 */
  text: string;
  /** 생략 시 `^BY` 높이를 따라 앞 필드에 따라 달라지므로 필수 */
  height: number;
  moduleWidth?: number;
  fieldOrientation?: ObjectValues<typeof ORIENTATION>;
  interpretationLine?: boolean;
  interpretationLineAbove?: boolean;
  checkDigit?: boolean;
  mode?: Code128Mode;
}
