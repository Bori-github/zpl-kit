import { COLOR, COLOR_VALUES } from '../../shared/constants';
import { assertInRange } from '../../shared/utils/assertInRange';
import { assertOneOf } from '../../shared/utils/assertValue';
import { renderFieldStart } from '../../shared/utils/renderFieldStart';
import { graphicCircle } from './commands';
import type { CircleCoreProps } from './types';

const MIN_DIAMETER = 3;
const MAX_DIAMETER = 4095;
const MIN_THICKNESS = 1;
const MAX_THICKNESS = 4095;

export function renderCircle(props: CircleCoreProps): string {
  const { diameter, thickness = MIN_THICKNESS, lineColor = COLOR.BLACK } = props;

  assertInRange('renderCircle', 'diameter', diameter, MIN_DIAMETER, MAX_DIAMETER);
  assertInRange('renderCircle', 'thickness', thickness, MIN_THICKNESS, MAX_THICKNESS);
  assertOneOf('renderCircle', 'lineColor', lineColor, COLOR_VALUES);

  return (
    renderFieldStart('renderCircle', props) + graphicCircle({ diameter, thickness, lineColor })
  );
}
