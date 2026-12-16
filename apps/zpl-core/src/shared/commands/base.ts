/**
 * ZPL 명령어를 문자열로 생성하는 함수 시그니처
 *
 * - `P`가 `void`이면 사용자가 전달할 매개변수가 없으므로 단순히 문자열을 반환하는 함수가 됩니다.
 * - `P`가 객체 타입이면 `params`로 해당 속성을 전달하여 명령 문자열을 동적으로 구성합니다.
 */
// `[P]`: 분배 조건부 타입 방지. 미적용 시 유니온(boolean 등) 매개변수가 never
export type Command<P = void> = [P] extends [void] ? () => string : (params: P) => string;

/** `Command<P>` 타입 추론용 항등 함수. 런타임 처리 없음 */
export const defineCommand = <P = void>(resolver: Command<P>): Command<P> => resolver;
