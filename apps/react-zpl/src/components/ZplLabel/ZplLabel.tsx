import type { ReactElement } from 'react';
import { renderLabel } from '@zpl-kit/zpl-core';
import { isPromiseLike, unwrapMemo } from './render';
import { toLabelNode, toLabelNodeAsync } from './toLabelNode';
import type { ZplElement, ZplLabelProps } from './types';

export const ZplLabel: ZplElement<ZplLabelProps> = ({ children }) => {
  return <div>{children}</div>;
};

ZplLabel.displayName = 'ZplLabel';

const assertLabelRoot = (functionName: string, element: ReactElement) => {
  if (unwrapMemo(element?.type) !== ZplLabel) {
    throw new Error(`${functionName}: 최상위 요소는 ZplLabel이어야 합니다.`);
  }
};

ZplLabel.print = (element) => {
  assertLabelRoot('ZplLabel.print', element);
  const node = toLabelNode(element); // ReactElement → LabelRootNode
  return renderLabel(node); // LabelRootNode → ZPL
};

ZplLabel.printAsync = async (element) => {
  if (isPromiseLike(element)) {
    throw new Error(
      'ZplLabel.printAsync: Promise를 전달할 수 없습니다. await한 결과를 전달하세요.'
    );
  }
  assertLabelRoot('ZplLabel.printAsync', element);
  return renderLabel(await toLabelNodeAsync(element));
};
