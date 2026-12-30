import { graphicBox } from '../../shared/commands';
import { COLOR, COLOR_VALUES } from '../../shared/constants';
import { assertInRange, MAX_DOTS } from '../../shared/utils/assertInRange';
import { assertOneOf } from '../../shared/utils/assertValue';
import { renderFieldStart } from '../../shared/utils/renderFieldStart';
import { LINE_DIRECTIONS } from './constants';
import type { LineCoreProps } from './types';

const MIN_THICKNESS = 1;
const DIRECTIONS: readonly string[] = LINE_DIRECTIONS;

export function renderLine(props: LineCoreProps): string {
  const { direction, length, thickness = MIN_THICKNESS, lineColor = COLOR.BLACK } = props;

  assertInRange('renderLine', 'thickness', thickness, MIN_THICKNESS, MAX_DOTS);
  // length가 thickness 미만이면 프린터가 thickness로 확장해 인쇄하므로 하한을 thickness로 지정
  assertInRange('renderLine', 'length', length, thickness, MAX_DOTS);
  assertOneOf('renderLine', 'direction', direction, DIRECTIONS);
  assertOneOf('renderLine', 'lineColor', lineColor, COLOR_VALUES);

  const graphic =
    direction === 'horizontal'
      ? graphicBox({ width: length, height: thickness, borderThickness: thickness, lineColor })
      : graphicBox({ width: thickness, height: length, borderThickness: thickness, lineColor });

  return renderFieldStart('renderLine', props) + graphic;
}
