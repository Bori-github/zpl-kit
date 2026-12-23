import type { ComponentClass, ReactElement, ReactNode } from 'react';
import * as React from 'react';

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
  return React.Children.toArray(rendered);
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
  React.Children.toArray(await callElement(element));

/** React 내부 dispatcher를 담은 객체와 필드 이름 */
type DispatcherSlot = [owner: Record<string, unknown>, key: string];

/**
 * 훅 호출을 처리하는 React 내부 dispatcher의 위치. 찾지 못하면 null
 *
 * - React 18: __SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher.current
 * - React 19: __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE.H
 * - React 19 서버 컴포넌트(react-server 조건): __SERVER_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE.H
 */
const findDispatcherSlot = (): DispatcherSlot | null => {
  const internals = React as unknown as Record<string, Record<string, unknown> | undefined>;
  const react18 = internals.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED
    ?.ReactCurrentDispatcher as Record<string, unknown> | undefined;
  if (react18 && 'current' in react18) return [react18, 'current'];
  const react19 =
    internals.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE ??
    internals.__SERVER_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  if (react19 && 'H' in react19) return [react19, 'H'];
  return null;
};

const dispatcherSlot = findDispatcherSlot();

/** 어떤 훅을 호출해도 그 훅 이름으로 에러를 발생시키는 dispatcher */
const blockedDispatcher = new Proxy(
  {},
  {
    get: (_, hookName) => () => {
      throw new TypeError(
        `ZplLabel: 라벨 컴포넌트에서는 훅(${String(hookName)})을 사용할 수 없습니다.`
      );
    },
  }
);

/**
 * 컴포넌트 호출 동안 React 내부 dispatcher를 blockedDispatcher로 교체하고 호출 후 복원
 *
 * 렌더링 중에 print()를 호출하면 라벨 컴포넌트의 훅이 화면 컴포넌트의 훅으로 처리되므로, 호출 시점과
 * 관계없이 훅을 막기 위해 교체한다. 비동기 컴포넌트는 첫 await 이전까지만 교체 구간에 포함된다.
 */
const withBlockedHooks = <T>(call: () => T): T => {
  if (!dispatcherSlot) return call();
  const [owner, key] = dispatcherSlot;
  const previous = owner[key];
  owner[key] = blockedDispatcher;
  try {
    return call();
  } finally {
    owner[key] = previous;
  }
};

/** 컴포넌트를 직접 호출해 반환값을 얻음. 비동기 컴포넌트는 Promise 반환 */
const callElement = (element: ReactElement): ReactNode | Promise<ReactNode> => {
  const props = element.props as { children?: ReactNode };
  const type = unwrapMemo(element.type);
  const wrapped = type as WrappedType | null;

  if (wrapped?.$$typeof === FORWARD_REF) return withBlockedHooks(() => wrapped.render(props, null));
  // lazy는 React 내부 필드(_payload, _init)로 불러오는 동작을 직접 구현해야 해서 지원하지 않음
  if (wrapped?.$$typeof === LAZY) {
    throw new Error('ZplLabel: React.lazy 컴포넌트를 지원하지 않습니다.');
  }
  if (typeof type === 'function') {
    const isClassComponent = !!type.prototype && !!type.prototype.isReactComponent;

    return withBlockedHooks(() =>
      isClassComponent
        ? new (type as ComponentClass)(props).render()
        : (type as (props: object) => ReactNode | Promise<ReactNode>)(props)
    );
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
