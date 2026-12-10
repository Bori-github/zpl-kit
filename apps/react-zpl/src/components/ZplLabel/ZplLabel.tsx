import { ReactElement } from 'react';

import { renderLabel } from '@zpl-kit/zpl-core';
import { toLabelNode } from '../../shared/toNode';
import type { ZplElement, ZplLabelProps } from './types';

interface ZplLabelComponent extends ZplElement<ZplLabelProps> {
  print: (element: ReactElement<ZplLabelProps>) => string;
}

export const ZplLabel: ZplLabelComponent = ({ children }) => {
  return <div>{children}</div>;
};

ZplLabel.displayName = 'ZplLabel';

ZplLabel.print = (element) => {
  const node = toLabelNode(element); // ReactElement → LabelRootNode
  return renderLabel(node); // LabelRootNode → ZPL
};
