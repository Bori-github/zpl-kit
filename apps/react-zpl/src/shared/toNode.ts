import type { ChildLabelNode } from '@zpl-kit/zpl-core';

/** 전역 심볼 레지스트리(Symbol.for) 키. 패키지 중복 설치 시에도 동일 심볼 */
export const ZPL_TO_NODE = Symbol.for('zpl-kit.toNode');

export type ToNode<P = unknown> = (props: P) => ChildLabelNode;

export const registerToNode = <P>(component: (props: P) => unknown, toNode: ToNode<P>) => {
  Object.assign(component, { [ZPL_TO_NODE]: toNode });
};
