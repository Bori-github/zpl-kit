import { defineCommand } from '../../shared/commands/base';
import type { ORIENTATION } from '../../shared/constants';
import type { ObjectValues } from '../../shared/types';
import { booleanToYesNo } from '../../shared/utils/booleanToYesNo';

export interface BarcodeEan13Params {
  orientation: ObjectValues<typeof ORIENTATION>;
  height: number;
  interpretationLine: boolean;
  interpretationLineAbove: boolean;
}

/**
 * ZPL `^BE` — EAN-13 바코드 필드 명령. `^FD`/`^FS`는 포함하지 않으며 `fieldData`와 함께 사용해야 함.
 *
 * @see https://docs.zebra.com/us/en/printers/software/zpl-pg/c-zpl-zpl-commands/r-zpl-be.html
 */
export const barcodeEan13 = defineCommand<BarcodeEan13Params>(
  ({ orientation, height, interpretationLine, interpretationLineAbove }) =>
    `^BE${orientation},${height},${booleanToYesNo(interpretationLine)},${booleanToYesNo(interpretationLineAbove)}`
);
