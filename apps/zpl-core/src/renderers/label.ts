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
  const { width, height, offsetX = 0, offsetY = 0, encoding = [UTF8_ENCODING] } = node.props;

  const context = createLabelContext(node.props);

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
