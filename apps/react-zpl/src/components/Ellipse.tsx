import { COLOR } from '@zpl-kit/zpl-core';
import { ObjectValues } from '../types';

export interface EllipseProps {
  width: number;
  height: number;
  fieldOriginX?: number;
  fieldOriginY?: number;
  thickness?: number;
  lineColor?: ObjectValues<typeof COLOR>;
}

export const Ellipse = (_props: EllipseProps) => <span />;

Ellipse.displayName = 'Ellipse';
