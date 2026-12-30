import { ORIENTATION_VALUES } from '../../shared/constants';
import type { ZplElementContext } from '../../shared/types';
import { assertInRange, MAX_DOTS } from '../../shared/utils/assertInRange';
import { assertFontName, assertOneOf } from '../../shared/utils/assertValue';
import { escapedFieldData } from '../../shared/utils/escapedFieldData';
import { renderFieldStart } from '../../shared/utils/renderFieldStart';
import { fieldBlock, fieldFont } from './commands';
import { ALIGN } from './constants';
import type { FieldBlockCoreProps, TextCoreProps } from './types';

const MAX_FIELD_BLOCK_VALUE = 9999;
const ALIGN_VALUES: readonly string[] = Object.values(ALIGN);

export function renderText(props: TextCoreProps, context: ZplElementContext): string {
  if (typeof props.text !== 'string') {
    throw new Error('renderText: text는 문자열이어야 합니다.');
  }

  return (
    renderFieldStart('renderText', props) +
    renderFieldFont('renderText', props, context) +
    escapedFieldData(props.text)
  );
}

/**
 * `\`는 `^FB` 안에서 이스케이프 문자이므로 `\\`로, 줄바꿈 문자는 `\&`로 변환.
 * 끝에 `\&`가 없으면 마지막 줄의 가운데, 오른쪽 정렬이 어긋나므로 항상 추가
 */
export function renderFieldBlock(props: FieldBlockCoreProps, context: ZplElementContext): string {
  const { text, blockWidth, maxLine, lineSpacing = 0, align = ALIGN.LEFT, indent = 0 } = props;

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
  assertOneOf('renderFieldBlock', 'align', align, ALIGN_VALUES);

  const blockText = text.replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\&');

  return (
    renderFieldStart('renderFieldBlock', props) +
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
    assertFontName(rendererName, 'fontName', props.fontName);
    assertInRange(rendererName, 'fontWidth', props.fontWidth, 0, MAX_DOTS);
    assertInRange(rendererName, 'fontHeight', props.fontHeight, 0, MAX_DOTS);
  } else {
    assertFontName(rendererName, 'defaultFontName', defaultFontName);
    assertInRange(rendererName, 'defaultFontWidth', defaultFontWidth, 0, MAX_DOTS);
    assertInRange(rendererName, 'defaultFontHeight', defaultFontHeight, 0, MAX_DOTS);
  }

  const { fontName, width, height } =
    fontInherit === false
      ? { fontName: props.fontName, width: props.fontWidth, height: props.fontHeight }
      : { fontName: defaultFontName, width: defaultFontWidth, height: defaultFontHeight };

  const _fieldOrientation = fieldOrientation ?? labelOrientation;
  assertOneOf(rendererName, 'fieldOrientation', _fieldOrientation, ORIENTATION_VALUES);

  return fieldFont({ fontName, fieldOrientation: _fieldOrientation, width, height });
}
