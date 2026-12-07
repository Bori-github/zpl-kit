import {
  changeDefaultFont,
  changeInternationalEncoding,
  endFormat,
  fieldOrientation,
  labelHome,
  labelLength,
  printWidth,
  startFormat,
} from '../commands';
import { ORIENTATION, UTF8_ENCODING } from '../constants';
import { LabelRootNode, ObjectValues, ZplElementContext } from '../types';
import { assertInRange, MAX_DOTS } from '../utils/assertInRange';
import { renderChildren } from './renderChildNode';

export interface LabelCoreProps {
  width: number;
  height: number;
  offsetX?: number;
  offsetY?: number;
  labelOrientation?: ObjectValues<typeof ORIENTATION>;
  encoding?: string[];
  defaultFontName?: string;
  defaultFontWidth?: number;
  defaultFontHeight?: number;
}

export function renderLabel(node: LabelRootNode): string {
  const { width, height, encoding = [UTF8_ENCODING] } = node.props;
  const offsetX = node.props.offsetX ?? 0;
  const offsetY = node.props.offsetY ?? 0;

  const context = createLabelContext(node.props);

  assertInRange('renderLabel', 'width', width, 2);
  assertInRange('renderLabel', 'height', height, 1, MAX_DOTS);
  assertInRange('renderLabel', 'offsetX', offsetX, 0, MAX_DOTS);
  assertInRange('renderLabel', 'offsetY', offsetY, 0, MAX_DOTS);
  assertInRange('renderLabel', 'defaultFontWidth', context.defaultFontWidth, 0, MAX_DOTS);
  assertInRange('renderLabel', 'defaultFontHeight', context.defaultFontHeight, 0, MAX_DOTS);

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
    defaultFontName: props.defaultFontName ?? 'J',
    defaultFontWidth: props.defaultFontWidth ?? 30,
    defaultFontHeight: props.defaultFontHeight ?? 30,
  };
}
