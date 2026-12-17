import { defineCommand } from '../../shared/commands/base';
import type { ORIENTATION } from '../../shared/constants';
import type { ObjectValues } from '../../shared/types';
import type { Code128Mode } from './types';

export interface BarcodeFieldDefaultParams {
  moduleWidth: number;
  ratio?: number;
  height?: number;
}

/**
 * ZPL `^BY` — 바코드 필드 기본값. 다음 `^BY`까지 유지. 생략한 매개변수는 이전 값 유지
 *
 * @see https://docs.zebra.com/us/en/printers/software/zpl-pg/c-zpl-zpl-commands/r-zpl-by.html
 */
export const barcodeFieldDefault = defineCommand<BarcodeFieldDefaultParams>(
  ({ moduleWidth, ratio, height }) => {
    const params = [moduleWidth, ratio ?? '', height ?? ''].join(',').replace(/,+$/, '');
    return `^BY${params}`;
  }
);

export interface BarcodeCode128Params {
  orientation: ObjectValues<typeof ORIENTATION>;
  height: number;
  interpretationLine: boolean;
  interpretationLineAbove: boolean;
  checkDigit: boolean;
  mode: Code128Mode;
}

const yesNo = (value: boolean) => (value ? 'Y' : 'N');

/**
 * ZPL `^BC` — Code 128 바코드 필드 명령. `^FD`/`^FS`는 포함하지 않으며 `fieldData`와 함께 사용해야 함.
 *
 * @see https://docs.zebra.com/us/en/printers/software/zpl-pg/c-zpl-zpl-commands/r-zpl-bc.html
 */
export const barcodeCode128 = defineCommand<BarcodeCode128Params>(
  ({ orientation, height, interpretationLine, interpretationLineAbove, checkDigit, mode }) =>
    `^BC${orientation},${height},${yesNo(interpretationLine)},${yesNo(interpretationLineAbove)},${yesNo(checkDigit)},${mode}`
);
