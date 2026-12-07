import { graphicBox } from '../commands';
import { COLOR } from '../constants';
import { ObjectValues } from '../types';
import { assertInRange } from '../utils/assertInRange';
import { renderFieldOrigin } from '../utils/renderFieldOrigin';

const MIN_LENGTH = 1;
const MIN_THICKNESS = 1;

export interface LineCoreProps {
  direction: 'horizontal' | 'vertical';
  length: number;
  fieldOriginX?: number;
  fieldOriginY?: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}

export function renderLine(props: LineCoreProps): string {
  const {
    direction,
    length,
    fieldOriginX = 0,
    fieldOriginY = 0,
    thickness = MIN_THICKNESS,
    lineColor = COLOR.BLACK,
  } = props;

  assertInRange('renderLine', 'length', length, MIN_LENGTH);
  assertInRange('renderLine', 'thickness', thickness, MIN_THICKNESS);

  const graphic =
    direction === 'horizontal'
      ? graphicBox({ width: length, height: thickness, borderThickness: thickness, lineColor })
      : graphicBox({ width: thickness, height: length, borderThickness: thickness, lineColor });

  return renderFieldOrigin('renderLine', fieldOriginX, fieldOriginY) + graphic;
}
