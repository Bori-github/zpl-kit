import type { ReactElement, ReactNode } from 'react';
import { isValidElement } from 'react';
import { renderLabel } from '@zpl-kit/zpl-core';
import { registerToNode } from '../../shared/toNode';
import {
  assertDepth,
  isComponentType,
  isPromiseLike,
  renderReactElement,
  renderReactElementAsync,
  unwrapMemo,
} from './render';
import { toLabelNode, toLabelNodeAsync } from './toLabelNode';
import type { ZplElement, ZplLabelProps } from './types';

export const ZplLabel: ZplElement<ZplLabelProps> = ({ children }) => {
  return <div>{children}</div>;
};

ZplLabel.displayName = 'ZplLabel';

registerToNode(ZplLabel, () => {
  throw new Error('ZplLabel: ZplLabel은 중첩해서 사용할 수 없습니다.');
});

function assertLabelRoot(functionName: string, node: ReactNode): asserts node is ReactElement {
  if (!isValidElement(node) || unwrapMemo(node.type) !== ZplLabel) {
    throw new Error(`${functionName}: 최상위 요소는 ZplLabel이어야 합니다.`);
  }
}

const isExpandable = (node: ReactNode): node is ReactElement =>
  isValidElement(node) && unwrapMemo(node.type) !== ZplLabel && isComponentType(node.type);

const resolveLabelRoot = (functionName: string, node: ReactNode, depth = 0): ReactElement => {
  if (isExpandable(node)) {
    assertDepth(depth);
    const rendered = renderReactElement(node);
    if (rendered.length === 1) return resolveLabelRoot(functionName, rendered[0], depth + 1);
  }
  assertLabelRoot(functionName, node);
  return node;
};

const resolveLabelRootAsync = async (
  functionName: string,
  node: ReactNode,
  depth = 0
): Promise<ReactElement> => {
  if (isExpandable(node)) {
    assertDepth(depth);
    const rendered = await renderReactElementAsync(node);
    if (rendered.length === 1) return resolveLabelRootAsync(functionName, rendered[0], depth + 1);
  }
  assertLabelRoot(functionName, node);
  return node;
};

ZplLabel.print = (element) => {
  const root = resolveLabelRoot('ZplLabel.print', element);
  const node = toLabelNode(root);
  return renderLabel(node);
};

ZplLabel.printAsync = async (element) => {
  if (isPromiseLike(element)) {
    throw new Error(
      'ZplLabel.printAsync: Promise를 전달할 수 없습니다. await한 결과를 전달하세요.'
    );
  }
  const root = await resolveLabelRootAsync('ZplLabel.printAsync', element);
  return renderLabel(await toLabelNodeAsync(root));
};
