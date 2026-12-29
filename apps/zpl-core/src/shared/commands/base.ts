// `[P]`: 분배 조건부 타입 방지. 미적용 시 유니온(boolean 등) 매개변수가 never
export type Command<P = void> = [P] extends [void] ? () => string : (params: P) => string;

export const defineCommand = <P = void>(resolver: Command<P>): Command<P> => resolver;
