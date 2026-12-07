import { graphicEllipse } from '../commands';
import { COLOR } from '../constants';
import { ObjectValues } from '../types';
import { assertInRange, isInRange } from '../utils/assertInRange';
import { renderFieldOrigin } from '../utils/renderFieldOrigin';

const MIN_SIZE = 3;
const MAX_SIZE = 4095;
const MIN_THICKNESS = 1;
const MAX_THICKNESS = 4095;

export interface EllipseCoreProps {
  width: number;
  height: number;
  fieldOriginX?: number;
  fieldOriginY?: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}

export function renderEllipse(props: EllipseCoreProps): string {
  const {
    width,
    height,
    fieldOriginX = 0,
    fieldOriginY = 0,
    thickness = MIN_THICKNESS,
    lineColor = COLOR.BLACK,
  } = props;

  if (!isInRange(width, MIN_SIZE, MAX_SIZE) || !isInRange(height, MIN_SIZE, MAX_SIZE)) {
    throw new Error(
      `renderEllipse: width와 height는 ${MIN_SIZE}~${MAX_SIZE} 사이여야 합니다. (width=${width}, height=${height})`
    );
  }
  assertInRange('renderEllipse', 'thickness', thickness, MIN_THICKNESS, MAX_THICKNESS);

  return (
    renderFieldOrigin('renderEllipse', fieldOriginX, fieldOriginY) +
    graphicEllipse({ width, height, thickness, lineColor })
  );
}
