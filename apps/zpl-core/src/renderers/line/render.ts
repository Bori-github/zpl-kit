import { graphicBox } from '../../shared/commands';
import { COLOR } from '../../shared/constants';
import { assertInRange, MAX_DOTS } from '../../shared/utils/assertInRange';
import { renderFieldStart } from '../../shared/utils/renderFieldStart';
import type { LineCoreProps } from './types';

const MIN_LENGTH = 1;
const MIN_THICKNESS = 1;

export function renderLine(props: LineCoreProps): string {
  const { direction, length, thickness = MIN_THICKNESS, lineColor = COLOR.BLACK } = props;

  assertInRange('renderLine', 'length', length, MIN_LENGTH, MAX_DOTS);
  assertInRange('renderLine', 'thickness', thickness, MIN_THICKNESS, MAX_DOTS);

  const graphic =
    direction === 'horizontal'
      ? graphicBox({ width: length, height: thickness, borderThickness: thickness, lineColor })
      : graphicBox({ width: thickness, height: length, borderThickness: thickness, lineColor });

  return renderFieldStart('renderLine', props) + graphic;
}
