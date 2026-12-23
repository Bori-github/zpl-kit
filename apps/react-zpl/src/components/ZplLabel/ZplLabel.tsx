import type { ReactElement, ReactNode } from 'react';
import { isValidElement } from 'react';
import { renderLabel } from '@zpl-kit/zpl-core';
import { registerToNode } from '../../shared/toNode';
import { isPromiseLike, renderReactElement, renderReactElementAsync, unwrapMemo } from './render';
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

const assertLabelRoot = (functionName: string, element: ReactElement) => {
  if (unwrapMemo(element?.type) !== ZplLabel) {
    throw new Error(`${functionName}: 최상위 요소는 ZplLabel이어야 합니다.`);
  }
};

/**
 * renderReactElement로 전개할 수 있는 요소 타입인지 판정
 *
 * 호스트 요소(문자열 타입)와 Fragment(심벌 타입)만 제외한다. 함수, 클래스, memo, forwardRef,
 * lazy 컴포넌트는 함수 또는 객체 타입이므로 포함되며, 전개 가능 여부는 renderReactElement가 판정한다.
 */
const isComponent = (type: unknown) => typeof type !== 'string' && typeof type !== 'symbol';

/**
 * 최상위 요소를 ZplLabel 요소로 확정
 *
 * ZplLabel이 아닌 컴포넌트이면 renderReactElement로 전개를 반복한다. 전개 결과가 요소 하나가 아니거나
 * 타입이 호스트 요소, Fragment이면 중단한다. 중단 시점의 요소가 ZplLabel이 아니면 assertLabelRoot가 에러를 발생시킨다.
 */
const resolveLabelRoot = (functionName: string, element: ReactElement): ReactElement => {
  let current: ReactNode = element;
  while (
    isValidElement(current) &&
    unwrapMemo(current.type) !== ZplLabel &&
    isComponent(current.type)
  ) {
    const rendered = renderReactElement(current);
    if (rendered.length !== 1) break;
    current = rendered[0];
  }
  assertLabelRoot(functionName, current as ReactElement);
  return current as ReactElement;
};

/** resolveLabelRoot와 같은 절차. 비동기 컴포넌트는 renderReactElementAsync로 완료 값을 전개 */
const resolveLabelRootAsync = async (
  functionName: string,
  element: ReactElement
): Promise<ReactElement> => {
  let current: ReactNode = element;
  while (
    isValidElement(current) &&
    unwrapMemo(current.type) !== ZplLabel &&
    isComponent(current.type)
  ) {
    const rendered = await renderReactElementAsync(current);
    if (rendered.length !== 1) break;
    current = rendered[0];
  }
  assertLabelRoot(functionName, current as ReactElement);
  return current as ReactElement;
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
