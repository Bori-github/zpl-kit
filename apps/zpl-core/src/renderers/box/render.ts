import { graphicBox } from '../../shared/commands';
import { COLOR } from '../../shared/constants';
import { assertInRange, MAX_DOTS } from '../../shared/utils/assertInRange';
import { renderFieldOrigin } from '../../shared/utils/renderFieldOrigin';
import { renderFieldReverse } from '../../shared/utils/renderFieldReverse';
import type { BoxCoreProps } from './types';

const MIN_SIZE = 1;
const MAX_RADIUS = 8;

/** 테두리는 안쪽으로 그려지므로 `thickness`가 짧은 변의 절반 이상이면 안쪽까지 `lineColor`로 채워짐 */
export function renderBox(props: BoxCoreProps): string {
  const {
    width,
    height,
    fieldOriginX = 0,
    fieldOriginY = 0,
    fieldReverse,
    thickness = MIN_SIZE,
    lineColor = COLOR.BLACK,
    radius = 0,
  } = props;

  assertInRange('renderBox', 'thickness', thickness, MIN_SIZE, MAX_DOTS);
  // thickness보다 작은 변은 프린터가 thickness로 늘려 인쇄하므로 thickness를 하한으로 사용
  assertInRange('renderBox', 'width', width, thickness, MAX_DOTS);
  assertInRange('renderBox', 'height', height, thickness, MAX_DOTS);
  assertInRange('renderBox', 'radius', radius, 0, MAX_RADIUS);

  return (
    renderFieldOrigin('renderBox', fieldOriginX, fieldOriginY) +
    renderFieldReverse('renderBox', fieldReverse) +
    graphicBox({ width, height, borderThickness: thickness, lineColor, radius })
  );
}
