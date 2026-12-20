import { COLOR } from '../../shared/constants';
import { assertInRange, MAX_DOTS } from '../../shared/utils/assertInRange';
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

  assertInRange('renderDiagonalLine', 'width', width, DIAGONAL_MIN, MAX_DOTS);
  assertInRange('renderDiagonalLine', 'height', height, DIAGONAL_MIN, MAX_DOTS);
  assertInRange('renderDiagonalLine', 'thickness', thickness, MIN_THICKNESS, MAX_DOTS);

  return (
    renderFieldStart('renderDiagonalLine', props) +
    graphicDiagonal({ width, height, thickness, lineColor, orientation })
  );
}
