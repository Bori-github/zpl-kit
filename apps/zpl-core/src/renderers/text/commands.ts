import { defineCommand } from '../../shared/commands/base';
import { ORIENTATION } from '../../shared/constants';
import type { ObjectValues } from '../../shared/types';
import type { ALIGN } from './constants';

interface FieldFontParams {
  fontName?: string; // A-Z, 0-9, downloaded font
  fieldOrientation?: ObjectValues<typeof ORIENTATION>;
  height: number; // scalable: 10 - 32000
  width: number; // scalable: 10 - 32000
}

export const fieldFont = defineCommand<FieldFontParams>(
  ({ fontName = '0', fieldOrientation = ORIENTATION.NO_ROTATION, height, width }) =>
    `^A${fontName}${fieldOrientation},${height},${width}`
);

interface FieldBlockParams {
  blockWidth?: number;
  maxLine?: number;
  lineSpacing?: number;
  align?: ObjectValues<typeof ALIGN>;
  indent?: number;
}

export const fieldBlock = defineCommand<FieldBlockParams>(
  ({ blockWidth = 0, maxLine = 1, lineSpacing = 0, align = 'L', indent = 0 }) =>
    `^FB${blockWidth},${maxLine},${lineSpacing},${align},${indent}`
);

/**
 * 필드를 배경의 반대 색으로 인쇄. 직후 필드 1개에만 적용
 *
 * @see https://docs.zebra.com/us/en/printers/software/zpl-pg/c-zpl-zpl-commands/r-zpl-fr.html
 */
export const fieldReverse = defineCommand(() => '^FR');

/**
 * `^FB`(Field Block) 내 `^FD`(Field Data)에서만 줄바꿈(CR/LF)으로 해석되는 이스케이프 시퀀스
 *
 * @see https://docs.zebra.com/us/en/printers/software/zpl-pg/c-zpl-zpl-commands/r-zpl-fb.html
 */
export const newLine = defineCommand(() => '\\&');
