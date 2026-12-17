import { defineCommand } from '../../shared/commands/base';
import type { ORIENTATION } from '../../shared/constants';
import type { ObjectValues } from '../../shared/types';
import { booleanToYesNo } from '../../shared/utils/booleanToYesNo';
import type { Code128Mode } from './types';

export interface BarcodeCode128Params {
  orientation: ObjectValues<typeof ORIENTATION>;
  height: number;
  interpretationLine: boolean;
  interpretationLineAbove: boolean;
  checkDigit: boolean;
  mode: Code128Mode;
}

/**
 * ZPL `^BC` — Code 128 바코드 필드 명령. `^FD`/`^FS`는 포함하지 않으며 `fieldData`와 함께 사용해야 함.
 *
 * @see https://docs.zebra.com/us/en/printers/software/zpl-pg/c-zpl-zpl-commands/r-zpl-bc.html
 */
export const barcodeCode128 = defineCommand<BarcodeCode128Params>(
  ({ orientation, height, interpretationLine, interpretationLineAbove, checkDigit, mode }) =>
    `^BC${orientation},${height},${booleanToYesNo(interpretationLine)},${booleanToYesNo(interpretationLineAbove)},${booleanToYesNo(checkDigit)},${mode}`
);
