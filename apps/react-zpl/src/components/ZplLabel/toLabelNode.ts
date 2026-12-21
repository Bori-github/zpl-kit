import type { ReactElement, ReactNode } from 'react';
import { isValidElement } from 'react';

import type { ChildLabelNode, LabelCoreProps, LabelRootNode } from '@zpl-kit/zpl-core';

import { ZPL_TO_NODE, type ToNode } from '../../shared/toNode';
import { renderReactElement, renderReactElementAsync, unwrapMemo } from './render';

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
    children: renderReactElement(element).flatMap(extractNodes),
  };
}

/** 비동기 컴포넌트를 포함한 ReactElement 트리를 LabelRootNode로 변환 */
export async function toLabelNodeAsync(element: ReactElement): Promise<LabelRootNode> {
  return {
    type: 'label',
    props: element.props as LabelCoreProps,
    children: await extractChildrenAsync(element),
  };
}

function extractNodes(node: ReactNode): ChildLabelNode[] {
  if (!isValidElement(node)) return [];

  const toNode = getToNode(node);
  if (toNode) return [toNode(node.props)];

  // ZPL 컴포넌트가 아니면 사용자 컴포넌트는 렌더링 결과를, div 등은 children을 재귀 탐색
  return renderReactElement(node).flatMap(extractNodes);
}

async function extractNodesAsync(node: ReactNode): Promise<ChildLabelNode[]> {
  if (!isValidElement(node)) return [];

  const toNode = getToNode(node);
  if (toNode) return [toNode(node.props)];

  return extractChildrenAsync(node);
}

/** 형제 노드를 병렬로 변환하고 결과를 선언한 순서대로 결합 */
async function extractChildrenAsync(element: ReactElement): Promise<ChildLabelNode[]> {
  const children = await renderReactElementAsync(element);
  return (await Promise.all(children.map(extractNodesAsync))).flat();
}

function getToNode(element: ReactElement): ToNode | undefined {
  return (unwrapMemo(element.type) as { [ZPL_TO_NODE]?: ToNode } | null)?.[ZPL_TO_NODE];
}
