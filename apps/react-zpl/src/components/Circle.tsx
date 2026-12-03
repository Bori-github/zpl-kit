import { COLOR } from '@zpl-kit/zpl-core';
import { ObjectValues } from '../types';

export interface CircleProps {
  diameter: number;
  fieldOriginX?: number;
  fieldOriginY?: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}

export const Circle = (_props: CircleProps) => <span />;

Circle.displayName = 'Circle';
