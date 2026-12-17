import { ORIENTATION_VALUES } from '../../shared/constants';
import type { ZplElementContext } from '../../shared/types';
import { MAX_DOTS } from '../../shared/utils/assertInRange';
import { assertIntegerInRange, assertOneOf } from '../../shared/utils/assertValue';
import { escapedFieldData } from '../../shared/utils/escapedFieldData';
import { renderFieldStart } from '../../shared/utils/renderFieldStart';
import { barcodeDataMatrix } from './commands';
import type { DataMatrixCoreProps } from './types';

export function renderDataMatrix(props: DataMatrixCoreProps, context: ZplElementContext): string {
  const { text, moduleSize = 10, fieldOrientation = context.labelOrientation } = props;

  if (typeof text !== 'string' || text.length === 0) {
    throw new Error('renderDataMatrix: text는 빈 문자열이 아닌 문자열이어야 합니다.');
  }
  // moduleSize를 생략하면 프린터가 ^BY 높이로 크기를 계산하므로 항상 출력
  assertIntegerInRange('renderDataMatrix', 'moduleSize', moduleSize, 1, MAX_DOTS);
  assertOneOf('renderDataMatrix', 'fieldOrientation', fieldOrientation, ORIENTATION_VALUES);

  // quality 200은 `_`를 이스케이프 문자로 해석하므로 `__`로 바꿔 `_` 자체를 인코딩.
  // 프린터가 ^FH의 16진수 변환을 먼저 처리하므로 `__` 변환 후 escapedFieldData 적용
  return (
    renderFieldStart('renderDataMatrix', props) +
    barcodeDataMatrix({ orientation: fieldOrientation, moduleSize }) +
    escapedFieldData(text.replace(/_/g, '__'))
  );
}
