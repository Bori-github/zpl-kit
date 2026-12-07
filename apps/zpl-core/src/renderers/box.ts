import { graphicBox } from '../commands';
import { COLOR } from '../constants';
import { ObjectValues } from '../types';
import { assertInRange, MAX_DOTS } from '../utils/assertInRange';
import { renderFieldOrigin } from '../utils/renderFieldOrigin';

const MIN_SIZE = 1;
const MAX_RADIUS = 8;

export interface BoxCoreProps {
  width: number;
  height: number;
  fieldOriginX?: number;
  fieldOriginY?: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
  radius?: number;
}

/** 테두리는 안쪽으로 그려지므로 `thickness`가 짧은 변의 절반 이상이면 안쪽까지 `lineColor`로 채워짐 */
export function renderBox(props: BoxCoreProps): string {
  const {
    width,
    height,
    fieldOriginX = 0,
    fieldOriginY = 0,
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
    graphicBox({ width, height, borderThickness: thickness, lineColor, radius })
  );
}
