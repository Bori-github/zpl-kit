import { barcodeFieldDefault, fieldData } from '../../shared/commands';
import { MODULE_WIDTH, ORIENTATION_VALUES } from '../../shared/constants';
import type { ZplElementContext } from '../../shared/types';
import { MAX_DOTS } from '../../shared/utils/assertInRange';
import { assertBoolean, assertIntegerInRange, assertOneOf } from '../../shared/utils/assertValue';
import { renderFieldStart } from '../../shared/utils/renderFieldStart';
import { barcodeEan13 } from './commands';
import type { Ean13CoreProps } from './types';

// 프린터가 12자리 외 입력의 자릿수를 임의로 조정하므로 12자리만 허용
const TWELVE_DIGITS = /^\d{12}$/;

export function renderEan13(props: Ean13CoreProps, context: ZplElementContext): string {
  const {
    text,
    height,
    moduleWidth = 2,
    fieldOrientation = context.labelOrientation,
    interpretationLine = true,
    interpretationLineAbove = false,
  } = props;

  if (typeof text !== 'string' || !TWELVE_DIGITS.test(text)) {
    throw new Error(`renderEan13: text는 숫자 12자리여야 합니다. (text=${String(text)})`);
  }
  assertIntegerInRange('renderEan13', 'height', height, 1, MAX_DOTS);
  assertIntegerInRange(
    'renderEan13',
    'moduleWidth',
    moduleWidth,
    MODULE_WIDTH.MIN,
    MODULE_WIDTH.MAX
  );
  assertOneOf('renderEan13', 'fieldOrientation', fieldOrientation, ORIENTATION_VALUES);
  assertBoolean('renderEan13', 'interpretationLine', interpretationLine);
  assertBoolean('renderEan13', 'interpretationLineAbove', interpretationLineAbove);

  // ^BY는 다음 ^BY까지 유지되므로 앞 바코드의 모듈 폭이 넘어오지 않게 매번 출력
  return (
    renderFieldStart('renderEan13', props) +
    barcodeFieldDefault({ moduleWidth }) +
    barcodeEan13({
      orientation: fieldOrientation,
      height,
      interpretationLine,
      interpretationLineAbove,
    }) +
    fieldData(text)
  );
}
