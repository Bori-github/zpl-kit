import type { ComponentClass, ReactElement, ReactNode } from 'react';
import * as React from 'react';
import { Children } from 'react';

/**
 * React 엘리먼트를 렌더링하여 ReactNode 배열로 변환하는 함수
 *
 * 이 함수는 React 엘리먼트를 받아서 실제 렌더링된 결과를 배열 형태로 반환합니다.
 * 함수 컴포넌트, 클래스 컴포넌트, 그리고 일반 엘리먼트를 모두 처리합니다.
 * 단순히 JSX를 렌더링하는 용도로 사용되며, 실제 React 렌더링 트리와는 별개입니다.
 *
 * ### 동작 방식
 * 1. **함수 컴포넌트 처리**: `element.type`이 함수인 경우
 *    - 클래스 컴포넌트인지 확인 (`isReactComponent` 프로토타입 체크)
 *    - 클래스 컴포넌트: 인스턴스를 생성하고 `render()` 메서드를 호출
 *    - 함수 컴포넌트: 함수를 직접 호출하여 JSX를 반환
 *
 * 2. **일반 엘리먼트 처리**: `element.type`이 함수가 아닌 경우
 *    - `children` 속성이 있으면 해당 children을 반환
 *    - children이 없으면 빈 배열 반환
 *
 * 3. **배열 변환**: 최종적으로 `Children.toArray()`를 사용하여
 *    - 단일 노드든 여러 노드든 일관된 배열 형태로 변환
 *    - React Fragment나 배열을 평탄화하여 처리
 *
 * @param element - 렌더링할 React 엘리먼트
 * @returns 렌더링된 ReactNode 배열. 엘리먼트를 렌더링할 수 없는 경우 빈 배열을 반환합니다.
 */
export const renderReactElement = (element: ReactElement): ReactNode[] => {
  const rendered = callElement(element);
  if (isPromiseLike(rendered)) {
    // 사용하지 않는 Promise가 거부되면 처리되지 않은 거부로 프로세스가 종료되므로 거부 처리
    void Promise.allSettled([rendered]);
    throw new Error(
      'ZplLabel.print: 비동기 컴포넌트를 지원하지 않습니다. ZplLabel.printAsync()를 사용하세요.'
    );
  }
  return Children.toArray(rendered);
};

const MAX_DEPTH = 1000;

/**
 * 전개 깊이가 상한을 넘으면 에러 발생. 자기 자신을 반환하는 컴포넌트처럼 끝나지 않는 전개를 중단
 *
 * depth는 현재 노드에 도달하기까지 컴포넌트를 전개한 횟수. print()에 전달한 요소와 ZplLabel의 자식이 0
 */
export const assertDepth = (depth: number) => {
  if (depth > MAX_DEPTH) {
    throw new Error(
      `ZplLabel: 컴포넌트 전개가 최대 깊이(${MAX_DEPTH}단계)를 초과했습니다. 컴포넌트가 자기 자신을 반환하는지 확인하세요.`
    );
  }
};

/** 비동기 컴포넌트가 반환한 Promise의 완료 값을 ReactNode 배열로 변환 */
export const renderReactElementAsync = async (element: ReactElement): Promise<ReactNode[]> =>
  Children.toArray(await callElement(element));

/** 설치된 React가 제공하는 훅 이름 */
const HOOK_NAMES = Object.keys(React).filter((key) => /^use([A-Z]|$)/.test(key));

/**
 * 훅 호출 실패 TypeError 문구에서 훅 이름을 추출. React 밖에서 실행한 컴포넌트는 React 내부 dispatcher가 null
 *
 * - V8: Cannot read properties of null (reading 'useState')
 * - Hermes: Cannot read property 'useState' of null
 * - JavaScriptCore: null is not an object (evaluating 'H.useState')
 * - SpiderMonkey: can't access property "useState", H is null
 */
const HOOK_CALL_ERROR = new RegExp(`[.'"](${HOOK_NAMES.join('|')})['"]`);

/** 훅 호출 실패이면 안내 에러로 변환. 원래 에러는 cause에 보존 */
const toHookError = (error: unknown): unknown => {
  const hookName = error instanceof TypeError && HOOK_CALL_ERROR.exec(error.message)?.[1];
  if (!hookName) return error;
  return new TypeError(`ZplLabel: 라벨 컴포넌트에서는 훅(${hookName})을 사용할 수 없습니다.`, {
    cause: error,
  });
};

/** invokeElement로 컴포넌트를 실행하고, 동기 에러와 Promise 거부 중 훅 호출 실패를 안내 에러로 변환 */
const callElement = (element: ReactElement): ReactNode | Promise<ReactNode> => {
  let rendered: ReactNode | Promise<ReactNode>;
  try {
    rendered = invokeElement(element);
  } catch (error) {
    throw toHookError(error);
  }
  if (!isPromiseLike(rendered)) return rendered;
  return Promise.resolve(rendered).catch((error: unknown) => {
    throw toHookError(error);
  });
};

/** 컴포넌트를 직접 호출해 반환값을 얻음. 비동기 컴포넌트는 Promise 반환 */
const invokeElement = (element: ReactElement): ReactNode | Promise<ReactNode> => {
  const props = element.props as { children?: ReactNode };
  const type = unwrapMemo(element.type);
  const wrapped = type as WrappedType | null;

  if (wrapped?.$$typeof === FORWARD_REF) return wrapped.render(props, null);
  // lazy는 React 내부 필드로만 컴포넌트를 불러올 수 있어 지원하지 않음
  if (wrapped?.$$typeof === LAZY) {
    throw new Error('ZplLabel: React.lazy 컴포넌트를 지원하지 않습니다.');
  }
  if (typeof type === 'function') {
    const isClassComponent = !!type.prototype && !!type.prototype.isReactComponent;

    return isClassComponent
      ? new (type as ComponentClass)(props).render()
      : (type as (props: object) => ReactNode | Promise<ReactNode>)(props);
  }
  return props.children ? props.children : [];
};

const MEMO = Symbol.for('react.memo');
const FORWARD_REF = Symbol.for('react.forward_ref');
const LAZY = Symbol.for('react.lazy');

type WrappedType = {
  $$typeof?: symbol;
  type?: unknown;
  render: (props: object, ref: null) => ReactNode;
};

/**
 * 함수, 클래스, memo, forwardRef, lazy 컴포넌트 타입인지 판정.
 * 호스트 요소(문자열), Fragment(심벌), Context.Provider(객체)는 거짓
 */
export const isComponentType = (type: unknown): boolean => {
  const unwrapped = unwrapMemo(type) as WrappedType | null;
  return (
    typeof unwrapped === 'function' ||
    unwrapped?.$$typeof === FORWARD_REF ||
    unwrapped?.$$typeof === LAZY
  );
};

/** memo로 감싼 컴포넌트의 원래 타입. memo가 중첩되면 모두 제거 */
export const unwrapMemo = (type: unknown): unknown =>
  (type as WrappedType | null)?.$$typeof === MEMO ? unwrapMemo((type as WrappedType).type) : type;

export const isPromiseLike = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as PromiseLike<unknown> | null)?.then === 'function';
