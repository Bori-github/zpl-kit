import type { PropsWithChildren, ReactElement } from 'react';
import type { LabelCoreProps } from '@zpl-kit/zpl-core';

export interface ZplLabelProps extends PropsWithChildren<LabelCoreProps> {}

/**
 * ZPL 라벨 루트 컴포넌트(ZplLabel)의 인터페이스
 * print()는 ZplLabel에서만 사용되며, ReactElement 트리를 ZPL 문자열로 변환한다.
 */
export interface ZplElement<Props = unknown> {
  displayName: string;

  (props: Props): ReactElement;

  print: (element: ReactElement<Props>) => string;

  /** 비동기 컴포넌트를 포함한 ReactElement 트리를 ZPL 문자열로 변환 */
  printAsync: (element: ReactElement<Props>) => Promise<string>;
}
