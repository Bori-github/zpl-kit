import { barcodeFieldDefault } from '../../shared/commands';
import { MODULE_WIDTH, ORIENTATION_VALUES } from '../../shared/constants';
import type { ZplElementContext } from '../../shared/types';
import { MAX_DOTS } from '../../shared/utils/assertInRange';
import { assertBoolean, assertIntegerInRange, assertOneOf } from '../../shared/utils/assertValue';
import { escapedFieldData } from '../../shared/utils/escapedFieldData';
import { renderFieldStart } from '../../shared/utils/renderFieldStart';
import { barcodeCode128 } from './commands';
import { CODE128_MODES } from './constants';
import type { Code128CoreProps } from './types';

const MODES: readonly string[] = CODE128_MODES;
// Code 128 문자 집합은 ASCII 0~127
const NON_ASCII = /[\u0080-\uffff]/;
// > 뒤에는 서브셋 전환 코드(><, >0, >=, >1~>8, 시작 코드 >9, >:, >;)만 허용
const INVALID_INVOCATION = />(?![<0=1-9:;])/;
// 모드 U에서 프린터가 숫자 19자리 외 입력을 임의로 조정
const NINETEEN_DIGITS = /^\d{19}$/;

export function renderCode128(props: Code128CoreProps, context: ZplElementContext): string {
  const {
    text,
    height,
    moduleWidth = 2,
    fieldOrientation = context.labelOrientation,
    interpretationLine = true,
    interpretationLineAbove = false,
    checkDigit = false,
    mode = 'N',
  } = props;

  if (typeof text !== 'string') {
    throw new Error('renderCode128: text는 문자열이어야 합니다.');
  }
  if (text.length === 0) {
    throw new Error('renderCode128: text는 빈 문자열일 수 없습니다.');
  }
  if (NON_ASCII.test(text)) {
    throw new Error('renderCode128: text는 ASCII 문자만 사용할 수 있습니다.');
  }
  if (mode === 'U' && !NINETEEN_DIGITS.test(text)) {
    throw new Error(`renderCode128: mode가 U이면 text는 숫자 19자리여야 합니다. (text=${text})`);
  }
  if (mode !== 'A' && INVALID_INVOCATION.test(text)) {
    // 모드 D는 >0을 잘못된 전환 코드로 처리
    const literalHint = mode === 'N' ? ' 문자 >는 >0으로 입력합니다.' : '';
    throw new Error(
      `renderCode128: text의 > 뒤에는 서브셋 전환 코드(<, 0, =, 1~9, :, ;)가 와야 합니다.${literalHint}`
    );
  }
  assertIntegerInRange('renderCode128', 'height', height, 1, MAX_DOTS);
  assertIntegerInRange(
    'renderCode128',
    'moduleWidth',
    moduleWidth,
    MODULE_WIDTH.MIN,
    MODULE_WIDTH.MAX
  );
  assertOneOf('renderCode128', 'fieldOrientation', fieldOrientation, ORIENTATION_VALUES);
  assertOneOf('renderCode128', 'mode', mode, MODES);
  assertBoolean('renderCode128', 'interpretationLine', interpretationLine);
  assertBoolean('renderCode128', 'interpretationLineAbove', interpretationLineAbove);
  assertBoolean('renderCode128', 'checkDigit', checkDigit);

  // ^BY는 다음 ^BY까지 유지되므로 앞 바코드의 모듈 폭이 넘어오지 않게 매번 출력
  return (
    renderFieldStart('renderCode128', props) +
    barcodeFieldDefault({ moduleWidth }) +
    barcodeCode128({
      orientation: fieldOrientation,
      height,
      interpretationLine,
      interpretationLineAbove,
      checkDigit,
      mode,
    }) +
    escapedFieldData(text)
  );
}
