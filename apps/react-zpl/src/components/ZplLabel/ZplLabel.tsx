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

// 중첩된 ZplLabel은 ChildLabelNode로 변환하지 않고 에러 발생
registerToNode(ZplLabel, () => {
  throw new Error('ZplLabel: ZplLabel은 중첩해서 사용할 수 없습니다.');
});

function assertLabelRoot(functionName: string, node: ReactNode): asserts node is ReactElement {
  if (!isValidElement(node) || unwrapMemo(node.type) !== ZplLabel) {
    throw new Error(`${functionName}: 최상위 요소는 ZplLabel이어야 합니다.`);
  }
}

/** 전개 대상인지 판정. ZplLabel이 아닌 컴포넌트 요소만 전개 */
const isExpandable = (node: ReactNode): node is ReactElement =>
  isValidElement(node) && unwrapMemo(node.type) !== ZplLabel && isComponentType(node.type);

/**
 * 최상위 요소를 ZplLabel 요소로 확정
 *
 * 전개 대상이면 renderReactElement로 전개한 결과로 재귀한다. 전개 대상이 아니거나 전개 결과가
 * 요소 하나가 아니면 assertLabelRoot로 ZplLabel인지 검사한다.
 */
const resolveLabelRoot = (functionName: string, node: ReactNode, depth = 0): ReactElement => {
  if (isExpandable(node)) {
    assertDepth(depth);
    const rendered = renderReactElement(node);
    if (rendered.length === 1) return resolveLabelRoot(functionName, rendered[0], depth + 1);
  }
  assertLabelRoot(functionName, node);
  return node;
};

/** resolveLabelRoot와 같은 절차. 비동기 컴포넌트는 renderReactElementAsync로 완료 값을 전개 */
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
  const node = toLabelNode(root); // ReactElement → LabelRootNode
  return renderLabel(node); // LabelRootNode → ZPL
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
