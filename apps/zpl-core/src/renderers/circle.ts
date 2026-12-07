import { graphicCircle } from '../commands';
import { COLOR } from '../constants';
import { ObjectValues } from '../types';
import { assertInRange } from '../utils/assertInRange';
import { renderFieldOrigin } from '../utils/renderFieldOrigin';

const MIN_DIAMETER = 3;
const MAX_DIAMETER = 4095;
const MIN_THICKNESS = 1;
const MAX_THICKNESS = 4095;

export interface CircleCoreProps {
  diameter: number;
  fieldOriginX?: number;
  fieldOriginY?: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}

export function renderCircle(props: CircleCoreProps): string {
  const {
    diameter,
    fieldOriginX = 0,
    fieldOriginY = 0,
    thickness = MIN_THICKNESS,
    lineColor = COLOR.BLACK,
  } = props;

  assertInRange('renderCircle', 'diameter', diameter, MIN_DIAMETER, MAX_DIAMETER);
  assertInRange('renderCircle', 'thickness', thickness, MIN_THICKNESS, MAX_THICKNESS);

  return (
    renderFieldOrigin('renderCircle', fieldOriginX, fieldOriginY) +
    graphicCircle({ diameter, thickness, lineColor })
  );
}
