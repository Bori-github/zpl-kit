import { fieldBlock, fieldFont, fieldOrigin } from '../commands';
import { ALIGN, ORIENTATION } from '../constants';
import { ObjectValues, ZplElementContext } from '../types';
import { escapedFieldData } from '../utils/escapedFieldData';

const MAX_FIELD_BLOCK_VALUE = 9999;

interface TextBaseCoreProps {
  text: string;
  fieldOriginX?: number;
  fieldOriginY?: number;
  fieldOrientation?: ObjectValues<typeof ORIENTATION>;
}

interface TextFontInheritCoreProps extends TextBaseCoreProps {
  fontInherit?: true;
  fontName?: never;
  fontWidth?: never;
  fontHeight?: never;
}

interface TextFontOwnCoreProps extends TextBaseCoreProps {
  fontInherit: false;
  fontName: string;
  fontWidth: number;
  fontHeight: number;
}

export type TextCoreProps = TextFontInheritCoreProps | TextFontOwnCoreProps;

export type FieldBlockCoreProps = TextCoreProps & {
  blockWidth: number;
  maxLine: number;
  lineSpacing?: number;
  align?: ObjectValues<typeof ALIGN>;
  indent?: number;
};

export function renderText(props: TextCoreProps, context: ZplElementContext): string {
  if (typeof props.text !== 'string') {
    throw new Error('renderText: text는 문자열이어야 합니다.');
  }

  return renderFieldOriginAndFont(props, context) + escapedFieldData(props.text);
}

/**
 * `\`는 `^FB` 안에서 이스케이프 문자이므로 `\\`로, 줄바꿈 문자는 `\&`로 변환.
 * 끝에 `\&`가 없으면 마지막 줄의 가운데, 오른쪽 정렬이 어긋나므로 항상 추가
 */
export function renderFieldBlock(props: FieldBlockCoreProps, context: ZplElementContext): string {
  const { text, blockWidth, maxLine, lineSpacing = 0, align, indent = 0 } = props;

  if (typeof text !== 'string') {
    throw new Error('renderFieldBlock: text는 문자열이어야 합니다.');
  }
  if (text.length === 0) {
    throw new Error('renderFieldBlock: text는 빈 문자열일 수 없습니다.');
  }
  if (!(blockWidth >= 1)) {
    throw new Error(
      `renderFieldBlock: blockWidth는 1 이상이어야 합니다. (blockWidth=${blockWidth})`
    );
  }
  assertFieldBlockRange('maxLine', maxLine, 1, MAX_FIELD_BLOCK_VALUE);
  assertFieldBlockRange('lineSpacing', lineSpacing, -MAX_FIELD_BLOCK_VALUE, MAX_FIELD_BLOCK_VALUE);
  assertFieldBlockRange('indent', indent, 0, MAX_FIELD_BLOCK_VALUE);

  const blockText = text.replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\&');

  return (
    renderFieldOriginAndFont(props, context) +
    fieldBlock({ blockWidth, maxLine, lineSpacing, align, indent }) +
    escapedFieldData(`${blockText}\\&`)
  );
}

/** `!(a && b)` 형태로 NaN도 범위 밖으로 처리 */
function assertFieldBlockRange(name: string, value: number, min: number, max: number): void {
  if (!(value >= min && value <= max)) {
    throw new Error(
      `renderFieldBlock: ${name}는 ${min}~${max} 사이여야 합니다. (${name}=${value})`
    );
  }
}

function renderFieldOriginAndFont(props: TextCoreProps, context: ZplElementContext): string {
  const { fieldOriginX = 0, fieldOriginY = 0, fieldOrientation, fontInherit } = props;
  const { defaultFontName, defaultFontWidth, defaultFontHeight, labelOrientation } = context;

  const { fontName, width, height } =
    fontInherit === false
      ? { fontName: props.fontName, width: props.fontWidth, height: props.fontHeight }
      : { fontName: defaultFontName, width: defaultFontWidth, height: defaultFontHeight };

  const _fieldOrientation = fieldOrientation ?? labelOrientation;

  return (
    fieldOrigin({ offsetX: fieldOriginX, offsetY: fieldOriginY }) +
    fieldFont({ fontName, fieldOrientation: _fieldOrientation, width, height })
  );
}
