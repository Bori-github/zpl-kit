import { ORIENTATION, ORIENTATION_VALUES } from '../shared/constants';
import type { ZplElementContext } from '../shared/types';
import { assertInRange, MAX_DOTS } from '../shared/utils/assertInRange';
import { assertFontName, assertIntegerInRange, assertOneOf } from '../shared/utils/assertValue';
import {
  changeDefaultFont,
  changeInternationalEncoding,
  endFormat,
  fieldOrientation,
  labelHome,
  labelLength,
  printWidth,
  startFormat,
} from './commands';
import { DEFAULT_KOREAN_FONT_NAME, DEFAULT_FONT_SIZE } from './constants';
import type { LabelRootNode } from './node';
import { renderChildren } from './node';
import type { LabelCoreProps } from './types';

const DIGITS = /^\d+$/;
const MAX_CHARACTER_SET = 36;

export function renderLabel(node: LabelRootNode): string {
  const { width, height, encoding } = node.props;
  const offsetX = node.props.offsetX ?? 0;
  const offsetY = node.props.offsetY ?? 0;

  const context = createLabelContext(node.props);

  assertInRange('renderLabel', 'width', width, 2);
  assertInRange('renderLabel', 'height', height, 1, MAX_DOTS);
  assertInRange('renderLabel', 'offsetX', offsetX, 0, MAX_DOTS);
  assertInRange('renderLabel', 'offsetY', offsetY, 0, MAX_DOTS);
  assertInRange('renderLabel', 'defaultFontWidth', context.defaultFontWidth, 0, MAX_DOTS);
  assertInRange('renderLabel', 'defaultFontHeight', context.defaultFontHeight, 0, MAX_DOTS);
  assertFontName('renderLabel', 'defaultFontName', context.defaultFontName);
  assertOneOf('renderLabel', 'labelOrientation', context.labelOrientation, ORIENTATION_VALUES);
  if (encoding !== undefined) {
    if (
      !Array.isArray(encoding) ||
      encoding.length === 0 ||
      !encoding.every((item) => typeof item === 'string' && DIGITS.test(item))
    ) {
      throw new Error(
        `renderLabel: encoding은 숫자 문자열을 하나 이상 담은 배열이어야 합니다. (encoding=${JSON.stringify(encoding)})`
      );
    }
    assertIntegerInRange('renderLabel', 'encoding[0]', Number(encoding[0]), 0, MAX_CHARACTER_SET);
  }

  return (
    startFormat() +
    printWidth(width) +
    labelLength(height) +
    fieldOrientation({ orientation: context.labelOrientation }) +
    labelHome({ offsetX, offsetY }) +
    changeInternationalEncoding(encoding) +
    changeDefaultFont({
      fontName: context.defaultFontName,
      width: context.defaultFontWidth,
      height: context.defaultFontHeight,
    }) +
    renderChildren(node.children, context).join('') +
    endFormat()
  );
}

export function createLabelContext(props: LabelCoreProps): ZplElementContext {
  return {
    labelOrientation: props.labelOrientation ?? ORIENTATION.NO_ROTATION,
    defaultFontName: props.defaultFontName ?? DEFAULT_KOREAN_FONT_NAME,
    defaultFontWidth: props.defaultFontWidth ?? DEFAULT_FONT_SIZE,
    defaultFontHeight: props.defaultFontHeight ?? DEFAULT_FONT_SIZE,
  };
}
