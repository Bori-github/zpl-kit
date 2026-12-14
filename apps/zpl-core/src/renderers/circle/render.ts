import { COLOR } from '../../shared/constants';
import { assertInRange } from '../../shared/utils/assertInRange';
import { renderFieldOrigin } from '../../shared/utils/renderFieldOrigin';
import { renderFieldReverse } from '../../shared/utils/renderFieldReverse';
import { graphicCircle } from './commands';
import type { CircleCoreProps } from './types';

const MIN_DIAMETER = 3;
const MAX_DIAMETER = 4095;
const MIN_THICKNESS = 1;
const MAX_THICKNESS = 4095;

export function renderCircle(props: CircleCoreProps): string {
  const {
    diameter,
    fieldOriginX = 0,
    fieldOriginY = 0,
    fieldReverse,
    thickness = MIN_THICKNESS,
    lineColor = COLOR.BLACK,
  } = props;

  assertInRange('renderCircle', 'diameter', diameter, MIN_DIAMETER, MAX_DIAMETER);
  assertInRange('renderCircle', 'thickness', thickness, MIN_THICKNESS, MAX_THICKNESS);

  return (
    renderFieldOrigin('renderCircle', fieldOriginX, fieldOriginY) +
    renderFieldReverse('renderCircle', fieldReverse) +
    graphicCircle({ diameter, thickness, lineColor })
  );
}
