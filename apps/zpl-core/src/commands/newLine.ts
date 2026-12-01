import { defineCommand } from './base';

/**
 * `^FB`(Field Block) 내 `^FD`(Field Data)에서만 줄바꿈(CR/LF)으로 해석되는 이스케이프 시퀀스
 *
 * @see https://docs.zebra.com/us/en/printers/software/zpl-pg/c-zpl-zpl-commands/r-zpl-fb.html
 */
export const newLine = defineCommand(() => '\\&');
