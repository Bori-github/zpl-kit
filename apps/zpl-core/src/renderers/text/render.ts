import type { ZplElementContext } from '../../shared/types';
import { assertInRange, MAX_DOTS } from '../../shared/utils/assertInRange';
import { escapedFieldData } from '../../shared/utils/escapedFieldData';
import { renderFieldOrigin } from '../../shared/utils/renderFieldOrigin';
import { renderFieldReverse } from '../../shared/utils/renderFieldReverse';
import { fieldBlock, fieldFont } from './commands';
import type { FieldBlockCoreProps, TextCoreProps } from './types';

const MAX_FIELD_BLOCK_VALUE = 9999;

export function renderText(props: TextCoreProps, context: ZplElementContext): string {
  if (typeof props.text !== 'string') {
    throw new Error('renderText: text는 문자열이어야 합니다.');
  }

  const { fieldOriginX = 0, fieldOriginY = 0, fieldReverse } = props;

  return (
    renderFieldOrigin('renderText', fieldOriginX, fieldOriginY) +
    renderFieldReverse('renderText', fieldReverse) +
    renderFieldFont('renderText', props, context) +
    escapedFieldData(props.text)
  );
}

/**
 * `\`는 `^FB` 안에서 이스케이프 문자이므로 `\\`로, 줄바꿈 문자는 `\&`로 변환.
 * 끝에 `\&`가 없으면 마지막 줄의 가운데, 오른쪽 정렬이 어긋나므로 항상 추가
 */
export function renderFieldBlock(props: FieldBlockCoreProps, context: ZplElementContext): string {
  const {
    text,
    fieldOriginX = 0,
    fieldOriginY = 0,
    fieldReverse,
    blockWidth,
    maxLine,
    lineSpacing = 0,
    align,
    indent = 0,
  } = props;

  if (typeof text !== 'string') {
    throw new Error('renderFieldBlock: text는 문자열이어야 합니다.');
  }
  if (text.length === 0) {
    throw new Error('renderFieldBlock: text는 빈 문자열일 수 없습니다.');
  }
  assertInRange('renderFieldBlock', 'blockWidth', blockWidth, 1);
  assertInRange('renderFieldBlock', 'maxLine', maxLine, 1, MAX_FIELD_BLOCK_VALUE);
  assertInRange(
    'renderFieldBlock',
    'lineSpacing',
    lineSpacing,
    -MAX_FIELD_BLOCK_VALUE,
    MAX_FIELD_BLOCK_VALUE
  );
  assertInRange('renderFieldBlock', 'indent', indent, 0, MAX_FIELD_BLOCK_VALUE);

  const blockText = text.replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\&');

  return (
    renderFieldOrigin('renderFieldBlock', fieldOriginX, fieldOriginY) +
    renderFieldReverse('renderFieldBlock', fieldReverse) +
    renderFieldFont('renderFieldBlock', props, context) +
    fieldBlock({ blockWidth, maxLine, lineSpacing, align, indent }) +
    escapedFieldData(`${blockText}\\&`)
  );
}

function renderFieldFont(
  rendererName: string,
  props: TextCoreProps,
  context: ZplElementContext
): string {
  const { fieldOrientation, fontInherit } = props;
  const { defaultFontName, defaultFontWidth, defaultFontHeight, labelOrientation } = context;

  if (fontInherit === false) {
    assertInRange(rendererName, 'fontWidth', props.fontWidth, 0, MAX_DOTS);
    assertInRange(rendererName, 'fontHeight', props.fontHeight, 0, MAX_DOTS);
  }

  const { fontName, width, height } =
    fontInherit === false
      ? { fontName: props.fontName, width: props.fontWidth, height: props.fontHeight }
      : { fontName: defaultFontName, width: defaultFontWidth, height: defaultFontHeight };

  const _fieldOrientation = fieldOrientation ?? labelOrientation;

  return fieldFont({ fontName, fieldOrientation: _fieldOrientation, width, height });
}
