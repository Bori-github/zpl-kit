import { COLOR, COLOR_VALUES } from '../../shared/constants';
import { assertInRange } from '../../shared/utils/assertInRange';
import { assertOneOf } from '../../shared/utils/assertValue';
import { renderFieldStart } from '../../shared/utils/renderFieldStart';
import { graphicEllipse } from './commands';
import type { EllipseCoreProps } from './types';

const MIN_SIZE = 3;
const MAX_SIZE = 4095;
const MIN_THICKNESS = 1;
const MAX_THICKNESS = 4095;

export function renderEllipse(props: EllipseCoreProps): string {
  const { width, height, thickness = MIN_THICKNESS, lineColor = COLOR.BLACK } = props;

  assertInRange('renderEllipse', 'width', width, MIN_SIZE, MAX_SIZE);
  assertInRange('renderEllipse', 'height', height, MIN_SIZE, MAX_SIZE);
  assertInRange('renderEllipse', 'thickness', thickness, MIN_THICKNESS, MAX_THICKNESS);
  assertOneOf('renderEllipse', 'lineColor', lineColor, COLOR_VALUES);

  return (
    renderFieldStart('renderEllipse', props) +
    graphicEllipse({ width, height, thickness, lineColor })
  );
}
