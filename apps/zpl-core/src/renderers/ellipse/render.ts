import { COLOR } from '../../shared/constants';
import { assertInRange, isInRange } from '../../shared/utils/assertInRange';
import { renderFieldOrigin } from '../../shared/utils/renderFieldOrigin';
import { renderFieldReverse } from '../../shared/utils/renderFieldReverse';
import { graphicEllipse } from './commands';
import type { EllipseCoreProps } from './types';

const MIN_SIZE = 3;
const MAX_SIZE = 4095;
const MIN_THICKNESS = 1;
const MAX_THICKNESS = 4095;

export function renderEllipse(props: EllipseCoreProps): string {
  const {
    width,
    height,
    fieldOriginX = 0,
    fieldOriginY = 0,
    fieldReverse,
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
    renderFieldReverse('renderEllipse', fieldReverse) +
    graphicEllipse({ width, height, thickness, lineColor })
  );
}
