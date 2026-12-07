import { graphicDiagonal } from '../commands';
import { COLOR, DIAGONAL_ORIENTATION } from '../constants';
import { ObjectValues } from '../types';
import { assertInRange, isInRange } from '../utils/assertInRange';
import { renderFieldOrigin } from '../utils/renderFieldOrigin';

const MIN_THICKNESS = 1;
const DIAGONAL_MIN = 3;

export interface DiagonalLineCoreProps {
  width: number;
  height: number;
  orientation?: ObjectValues<typeof DIAGONAL_ORIENTATION>;
  fieldOriginX?: number;
  fieldOriginY?: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}

export function renderDiagonalLine(props: DiagonalLineCoreProps): string {
  const {
    width,
    height,
    orientation = DIAGONAL_ORIENTATION.RIGHT_DOWN,
    fieldOriginX = 0,
    fieldOriginY = 0,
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
    graphicDiagonal({ width, height, thickness, lineColor, orientation })
  );
}
