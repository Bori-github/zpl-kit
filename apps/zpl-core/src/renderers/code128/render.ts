import type { ZplElementContext } from '../../shared/types';
import { assertInRange, MAX_DOTS } from '../../shared/utils/assertInRange';
import { escapedFieldData } from '../../shared/utils/escapedFieldData';
import { renderFieldStart } from '../../shared/utils/renderFieldStart';
import { barcodeCode128, barcodeFieldDefault } from './commands';
import type { Code128CoreProps } from './types';

const MIN_MODULE_WIDTH = 1;
const MAX_MODULE_WIDTH = 10;
const MODES = ['N', 'U', 'A', 'D'];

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
  assertInRange('renderCode128', 'height', height, 1, MAX_DOTS);
  if (
    !Number.isInteger(moduleWidth) ||
    moduleWidth < MIN_MODULE_WIDTH ||
    moduleWidth > MAX_MODULE_WIDTH
  ) {
    throw new Error(
      `renderCode128: moduleWidth는 ${MIN_MODULE_WIDTH}~${MAX_MODULE_WIDTH} 정수여야 합니다. (moduleWidth=${moduleWidth})`
    );
  }
  if (!MODES.includes(mode)) {
    throw new Error(`renderCode128: mode는 ${MODES.join(', ')} 중 하나여야 합니다. (mode=${mode})`);
  }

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
