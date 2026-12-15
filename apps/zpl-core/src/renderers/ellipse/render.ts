import { COLOR } from '../../shared/constants';
import { assertInRange, isInRange } from '../../shared/utils/assertInRange';
import { renderFieldStart } from '../../shared/utils/renderFieldStart';
import { graphicEllipse } from './commands';
import type { EllipseCoreProps } from './types';

const MIN_SIZE = 3;
const MAX_SIZE = 4095;
const MIN_THICKNESS = 1;
const MAX_THICKNESS = 4095;

export function renderEllipse(props: EllipseCoreProps): string {
  const { width, height, thickness = MIN_THICKNESS, lineColor = COLOR.BLACK } = props;

  if (!isInRange(width, MIN_SIZE, MAX_SIZE) || !isInRange(height, MIN_SIZE, MAX_SIZE)) {
    throw new Error(
      `renderEllipse: width와 height는 ${MIN_SIZE}~${MAX_SIZE} 사이여야 합니다. (width=${width}, height=${height})`
    );
  }
  assertInRange('renderEllipse', 'thickness', thickness, MIN_THICKNESS, MAX_THICKNESS);

  return (
    renderFieldStart('renderEllipse', props) +
    graphicEllipse({ width, height, thickness, lineColor })
  );
}
