import type { PropsWithChildren } from 'react';

/** 합집합의 각 항에 Omit 적용 */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export type WithChildren<T> = PropsWithChildren<DistributiveOmit<T, 'text'>>;
