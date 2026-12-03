import { PropsWithChildren, ReactElement } from 'react';

import { renderLabel, type LabelCoreProps } from '@zpl-kit/zpl-core';
import { toLabelNode } from '../utils';
import { ZplElement } from '../types';

interface ZplLabelProps extends LabelCoreProps, PropsWithChildren {}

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
