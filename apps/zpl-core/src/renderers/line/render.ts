import { graphicBox } from '../../shared/commands';
import { COLOR } from '../../shared/constants';
import { assertInRange } from '../../shared/utils/assertInRange';
import { renderFieldOrigin } from '../../shared/utils/renderFieldOrigin';
import type { LineCoreProps } from './types';

const MIN_LENGTH = 1;
const MIN_THICKNESS = 1;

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
