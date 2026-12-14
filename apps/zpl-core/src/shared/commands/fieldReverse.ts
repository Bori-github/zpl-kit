import { defineCommand } from './base';

/**
 * 필드 반전 인쇄. 현재 필드(`^FO`~`^FS`) 1개에만 적용
 *
 * @see https://docs.zebra.com/us/en/printers/software/zpl-pg/c-zpl-zpl-commands/r-zpl-fr.html
 */
export const fieldReverse = defineCommand(() => '^FR');
