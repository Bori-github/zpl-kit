import { defineCommand } from './base';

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
