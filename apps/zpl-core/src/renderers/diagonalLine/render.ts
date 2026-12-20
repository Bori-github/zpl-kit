import { COLOR } from '../../shared/constants';
import { assertInRange, isInRange, MAX_DOTS } from '../../shared/utils/assertInRange';
import { renderFieldStart } from '../../shared/utils/renderFieldStart';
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
    thickness = MIN_THICKNESS,
    lineColor = COLOR.BLACK,
  } = props;

  if (!isInRange(width, DIAGONAL_MIN, MAX_DOTS) || !isInRange(height, DIAGONAL_MIN, MAX_DOTS)) {
    throw new Error(
      `renderDiagonalLine: width와 height는 ${DIAGONAL_MIN}~${MAX_DOTS} 사이여야 합니다. (width=${width}, height=${height})`
    );
  }
  assertInRange('renderDiagonalLine', 'thickness', thickness, MIN_THICKNESS, MAX_DOTS);

  return (
    renderFieldStart('renderDiagonalLine', props) +
    graphicDiagonal({ width, height, thickness, lineColor, orientation })
  );
}
