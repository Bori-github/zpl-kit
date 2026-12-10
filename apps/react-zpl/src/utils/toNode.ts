import { Children, isValidElement, ReactElement, ReactNode } from 'react';

import { ChildLabelNode, LabelRootNode, type LabelCoreProps } from '@zpl-kit/zpl-core';

import { renderReactElement } from './render';

/** 전역 심볼 레지스트리(Symbol.for) 키. 패키지 중복 설치 시에도 동일 심볼 */
export const ZPL_TO_NODE = Symbol.for('zpl-kit.toNode');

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

/** React가 나눈 문자열, 숫자 자식(예: `합계 {n}개` → `['합계 ', n, '개']`)을 하나의 문자열로 결합 */
export function toText(componentName: string, children: ReactNode): string {
  const text = Children.toArray(children)
    .map((child) => {
      if (typeof child === 'string' || typeof child === 'number') return String(child);
      throw new Error(`${componentName}: 자식은 문자열 또는 숫자여야 합니다.`);
    })
    .join('');
  if (text === '') throw new Error(`${componentName}: 자식은 비어 있을 수 없습니다.`);
  return text;
}
