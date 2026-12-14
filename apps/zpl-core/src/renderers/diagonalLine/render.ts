import { COLOR } from '../../shared/constants';
import { assertInRange, isInRange } from '../../shared/utils/assertInRange';
import { renderFieldOrigin } from '../../shared/utils/renderFieldOrigin';
import { renderFieldReverse } from '../../shared/utils/renderFieldReverse';
import { graphicDiagonal } from './commands';
import { DIAGONAL_ORIENTATION } from './constants';
import type { DiagonalLineCoreProps } from './types';

const MIN_THICKNESS = 1;
const DIAGONAL_MIN = 3;

export function renderDiagonalLine(props: DiagonalLineCoreProps): string {
  const {
    width,
    height,
    orientation = DIAGONAL_ORIENTATION.RIGHT_DOWN,
    fieldOriginX = 0,
    fieldOriginY = 0,
    fieldReverse,
    thickness = MIN_THICKNESS,
    lineColor = COLOR.BLACK,
  } = props;

  if (!isInRange(width, DIAGONAL_MIN) || !isInRange(height, DIAGONAL_MIN)) {
    throw new Error(
      `renderDiagonalLine: width와 height는 ${DIAGONAL_MIN} 이상이어야 합니다. (width=${width}, height=${height})`
    );
  }
  assertInRange('renderDiagonalLine', 'thickness', thickness, MIN_THICKNESS);

  return (
    renderFieldOrigin('renderDiagonalLine', fieldOriginX, fieldOriginY) +
    renderFieldReverse('renderDiagonalLine', fieldReverse) +
    graphicDiagonal({ width, height, thickness, lineColor, orientation })
  );
}
