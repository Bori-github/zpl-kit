import { renderLabel } from '@zpl-kit/zpl-core';
import { toLabelNode, toLabelNodeAsync } from './toLabelNode';
import type { ZplElement, ZplLabelProps } from './types';

export const ZplLabel: ZplElement<ZplLabelProps> = ({ children }) => {
  return <div>{children}</div>;
};

ZplLabel.displayName = 'ZplLabel';

ZplLabel.print = (element) => {
  const node = toLabelNode(element); // ReactElement → LabelRootNode
  return renderLabel(node); // LabelRootNode → ZPL
};

ZplLabel.printAsync = async (element) => renderLabel(await toLabelNodeAsync(element));
