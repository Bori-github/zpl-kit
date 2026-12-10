import { isValidElement, ReactElement, ReactNode } from 'react';

import { ChildLabelNode, LabelRootNode, type LabelCoreProps } from '@zpl-kit/zpl-core';

import { ZPL_TO_NODE } from '../../shared/nodeType';
import { renderReactElement } from './render';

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

function extractNodes(node: ReactNode): ChildLabelNode[] {
  if (!isValidElement(node)) return [];

  const childNode = toChildNode(node);
  if (childNode) return [childNode];

  // ZPL 컴포넌트가 아니면 사용자 컴포넌트는 렌더링 결과를, div 등은 children을 재귀 탐색
  return renderReactElement(node).flatMap(extractNodes);
}

function toChildNode(node: ReactElement): ChildLabelNode | undefined {
  const toNode = (node.type as { [ZPL_TO_NODE]?: (props: unknown) => ChildLabelNode })[ZPL_TO_NODE];
  return toNode?.(node.props);
}
