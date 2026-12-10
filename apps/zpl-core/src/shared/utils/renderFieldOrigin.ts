import { fieldOrigin } from '../../commands';
import { assertInRange, MAX_DOTS } from './assertInRange';

export function renderFieldOrigin(rendererName: string, x: number, y: number): string {
  assertInRange(rendererName, 'fieldOriginX', x, 0, MAX_DOTS);
  assertInRange(rendererName, 'fieldOriginY', y, 0, MAX_DOTS);

  return fieldOrigin({ offsetX: x, offsetY: y });
}
