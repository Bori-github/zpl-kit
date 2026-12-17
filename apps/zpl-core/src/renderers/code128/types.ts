import type { ORIENTATION } from '../../shared/constants';
import type { FieldStartProps, ObjectValues } from '../../shared/types';

/** ZPL `^BC`의 `m`(모드). N: 없음, U: UCC Case, A: 자동, D: UCC/EAN */
export type Code128Mode = 'N' | 'U' | 'A' | 'D';

export interface Code128CoreProps extends FieldStartProps {
  /** `>`로 시작하는 2글자는 서브셋 전환 코드로 해석됨(예: `>;` 서브셋 C, `>8` FNC1) */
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
