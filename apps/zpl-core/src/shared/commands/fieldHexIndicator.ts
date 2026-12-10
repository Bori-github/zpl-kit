import { defineCommand } from './base';

/**
 * 직후 `^FD`(Field Data) 1개에만 적용되는 필드 단위 명령
 *
 * @see https://docs.zebra.com/us/en/printers/software/zpl-pg/c-zpl-zpl-commands/r-zpl-fh.html
 */
export const fieldHexIndicator = defineCommand(() => '^FH');
