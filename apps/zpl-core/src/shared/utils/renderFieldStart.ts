import { fieldOrigin, fieldReverse } from '../commands';
import { assertInRange, MAX_DOTS } from './assertInRange';

interface FieldStartProps {
  fieldOriginX?: number;
  fieldOriginY?: number;
  fieldReverse?: boolean;
}

/** 필드 원점(`^FO`)과 필드 반전 인쇄(`^FR`) 명령 생성. `^FR`은 `fieldReverse: true`일 때만 출력 */
export function renderFieldStart(rendererName: string, props: FieldStartProps): string {
  const { fieldOriginX = 0, fieldOriginY = 0, fieldReverse: reverse } = props;

  assertInRange(rendererName, 'fieldOriginX', fieldOriginX, 0, MAX_DOTS);
  assertInRange(rendererName, 'fieldOriginY', fieldOriginY, 0, MAX_DOTS);
  if (reverse !== undefined && typeof reverse !== 'boolean') {
    throw new Error(
      `${rendererName}: fieldReverse는 boolean이어야 합니다. (fieldReverse=${String(reverse)})`
    );
  }

  return (
    fieldOrigin({ offsetX: fieldOriginX, offsetY: fieldOriginY }) + (reverse ? fieldReverse() : '')
  );
}
