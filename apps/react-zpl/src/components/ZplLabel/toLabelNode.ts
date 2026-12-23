import type { ReactElement, ReactNode } from 'react';
import { Children, isValidElement } from 'react';

import type { ChildLabelNode, LabelCoreProps, LabelRootNode } from '@zpl-kit/zpl-core';

import { ZPL_TO_NODE, type ToNode } from '../../shared/toNode';
import { assertDepth, renderReactElement, renderReactElementAsync, unwrapMemo } from './render';

/**
 * ReactElement 트리를 LabelRootNode로 변환한다.
 *
 * ZplLabel element를 받아 자식 컴포넌트들을 재귀적으로 순회하며
 * zpl-core가 이해하는 순수 데이터 트리(LabelNode)를 생성한다.
 */
export function toLabelNode(element: ReactElement): LabelRootNode {
  return {
    type: 'label',
    props: element.props as LabelCoreProps,
    children: labelChildren(element).flatMap((child) => extractNodes(child, 0)),
  };
}

/** 비동기 컴포넌트를 포함한 ReactElement 트리를 LabelRootNode로 변환 */
export async function toLabelNodeAsync(element: ReactElement): Promise<LabelRootNode> {
  return {
    type: 'label',
    props: element.props as LabelCoreProps,
    children: (
      await Promise.all(labelChildren(element).map((child) => extractNodesAsync(child, 0)))
    ).flat(),
  };
}

/** ZplLabel 요소의 자식. ZplLabel 함수를 실행하면 반환값 div가 호스트 요소 에러에 걸리므로 props.children에서 읽음 */
function labelChildren(element: ReactElement): ReactNode[] {
  return Children.toArray((element.props as { children?: ReactNode }).children);
}

function extractNodes(node: ReactNode, depth: number): ChildLabelNode[] {
  if (!isValidElement(node)) return [];
  assertNotHostElement(node);

  const toNode = getToNode(node);
  if (toNode) return [toNode(node.props)];

  // ZPL 컴포넌트가 아니면 사용자 컴포넌트는 실행 결과를, Fragment 등은 props.children을 다시 탐색
  assertDepth(depth);
  return renderReactElement(node).flatMap((child) => extractNodes(child, depth + 1));
}

async function extractNodesAsync(node: ReactNode, depth: number): Promise<ChildLabelNode[]> {
  if (!isValidElement(node)) return [];
  assertNotHostElement(node);

  const toNode = getToNode(node);
  if (toNode) return [toNode(node.props)];

  return extractChildrenAsync(node, depth);
}

/** 호스트 요소(div, span 등 타입이 문자열인 요소)는 ZPL로 변환할 수 없으므로 에러 발생 */
function assertNotHostElement(element: ReactElement) {
  if (typeof element.type === 'string') {
    throw new Error(`ZplLabel: 라벨 안에 호스트 요소(<${element.type}>)를 사용할 수 없습니다.`);
  }
}

/** 형제 노드를 병렬로 변환하고 결과를 선언한 순서대로 결합 */
async function extractChildrenAsync(
  element: ReactElement,
  depth: number
): Promise<ChildLabelNode[]> {
  assertDepth(depth);
  const children = await renderReactElementAsync(element);
  return (await Promise.all(children.map((child) => extractNodesAsync(child, depth + 1)))).flat();
}

function getToNode(element: ReactElement): ToNode | undefined {
  return (unwrapMemo(element.type) as { [ZPL_TO_NODE]?: ToNode } | null)?.[ZPL_TO_NODE];
}
