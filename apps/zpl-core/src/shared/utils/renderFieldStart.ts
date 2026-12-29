import { fieldOrigin, fieldReverse as fieldReverseCommand } from '../commands';
import type { FieldStartProps } from '../types';
import { assertInRange, MAX_DOTS } from './assertInRange';
import { assertBoolean } from './assertValue';

export function renderFieldStart(rendererName: string, props: FieldStartProps): string {
  const { fieldOriginX = 0, fieldOriginY = 0, fieldReverse } = props;

  assertInRange(rendererName, 'fieldOriginX', fieldOriginX, 0, MAX_DOTS);
  assertInRange(rendererName, 'fieldOriginY', fieldOriginY, 0, MAX_DOTS);
  if (fieldReverse !== undefined) assertBoolean(rendererName, 'fieldReverse', fieldReverse);

  return (
    fieldOrigin({ offsetX: fieldOriginX, offsetY: fieldOriginY }) +
    (fieldReverse ? fieldReverseCommand() : '')
  );
}
