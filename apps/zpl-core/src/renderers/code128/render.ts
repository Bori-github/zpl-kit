import { ORIENTATION } from '../../shared/constants';
import type { ZplElementContext } from '../../shared/types';
import { isInRange, MAX_DOTS } from '../../shared/utils/assertInRange';
import { escapedFieldData } from '../../shared/utils/escapedFieldData';
import { renderFieldStart } from '../../shared/utils/renderFieldStart';
import { barcodeCode128, barcodeFieldDefault } from './commands';
import { CODE128_MODES } from './constants';
import type { Code128CoreProps } from './types';

const MIN_MODULE_WIDTH = 1;
const MAX_MODULE_WIDTH = 10;
const ORIENTATIONS: string[] = Object.values(ORIENTATION);
const MODES: readonly string[] = CODE128_MODES;
// Code 128 문자 집합은 ASCII 0~127
const NON_ASCII = /[\u0080-\uffff]/;
// > 뒤에는 서브셋 전환 코드(><, >0, >=, >1~>8, 시작 코드 >9, >:, >;)만 허용
const INVALID_INVOCATION = />(?![<0=1-9:;])/;

function assertIntegerInRange(name: string, value: number, min: number, max: number): void {
  if (Number.isInteger(value) && isInRange(value, min, max)) return;
  throw new Error(`renderCode128: ${name}는 ${min}~${max} 정수여야 합니다. (${name}=${value})`);
}

function assertOneOf(name: string, value: string, allowed: readonly string[]): void {
  if (allowed.includes(value)) return;
  throw new Error(
    `renderCode128: ${name}는 ${allowed.join(', ')} 중 하나여야 합니다. (${name}=${value})`
  );
}

function assertBoolean(name: string, value: unknown): void {
  if (typeof value === 'boolean') return;
  throw new Error(`renderCode128: ${name}는 boolean이어야 합니다. (${name}=${String(value)})`);
}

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
  if (INVALID_INVOCATION.test(text)) {
    throw new Error(
      'renderCode128: text의 > 뒤에는 서브셋 전환 코드(<, 0, =, 1~9, :, ;)가 와야 합니다. 문자 >는 >0으로 입력합니다.'
    );
  }
  assertIntegerInRange('height', height, 1, MAX_DOTS);
  assertIntegerInRange('moduleWidth', moduleWidth, MIN_MODULE_WIDTH, MAX_MODULE_WIDTH);
  assertOneOf('fieldOrientation', fieldOrientation, ORIENTATIONS);
  assertOneOf('mode', mode, MODES);
  assertBoolean('interpretationLine', interpretationLine);
  assertBoolean('interpretationLineAbove', interpretationLineAbove);
  assertBoolean('checkDigit', checkDigit);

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
