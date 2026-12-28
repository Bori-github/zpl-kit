import { defineCommand } from '../../shared/commands/base';

/**
 * ZPL `^FX` — 인쇄되지 않는 주석 명령
 *
 * @see https://docs.zebra.com/us/en/printers/software/zpl-pg/c-zpl-zpl-commands/r-zpl-fx.html
 */
export const comment = defineCommand((text: string) => `^FX${text}^FS`);
