import { defineCommand } from '../../shared/commands/base';
import type { ORIENTATION } from '../../shared/constants';
import type { ObjectValues } from '../../shared/types';

export interface BarcodeDataMatrixParams {
  orientation: ObjectValues<typeof ORIENTATION>;
  moduleSize: number;
}

/**
 * ZPL `^BX` — Data Matrix 바코드 필드 명령. quality 200, 이스케이프 문자 `_`로 고정. `^FD`/`^FS`는 포함하지 않으며 `fieldData`와 함께 사용해야 함.
 *
 * @see https://docs.zebra.com/us/en/printers/software/zpl-pg/c-zpl-zpl-commands/r-zpl-bx.html
 */
export const barcodeDataMatrix = defineCommand<BarcodeDataMatrixParams>(
  ({ orientation, moduleSize }) => `^BX${orientation},${moduleSize},200,,,,_`
);
