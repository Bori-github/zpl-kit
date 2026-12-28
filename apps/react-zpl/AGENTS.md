## 아키텍처

허용 대상에 없는 폴더와 패키지는 import 금지.

| 층            | 기준                                 | import 허용 대상                         |
| ------------- | ------------------------------------ | ---------------------------------------- |
| `components/` | 사용자가 JSX로 작성하는 컴포넌트인가 | `shared/*`, `@zpl-kit/zpl-core`, `react` |
| `shared/`     | 둘 이상의 컴포넌트가 사용하는가      | `@zpl-kit/zpl-core`, `react`             |

## 렌더링 흐름

- 컴포넌트: JSX 위치만 표시. 실제 변환은 `ZplLabel.print()`
- `ZplLabel.print()`, `printAsync()`: 최상위 요소가 `ZplLabel`이 아닌 컴포넌트이면 `ZplLabel` 요소가 반환될 때까지 전개한 뒤 `toLabelNode`에 전달
- `renderReactElement`: ReactDOM 없이 함수 컴포넌트를 직접 호출해 트리를 전개. 사용자 정의 컴포넌트는 zpl-kit 컴포넌트를 찾을 때까지 재귀로 전개
- `toLabelNode`: 컴포넌트에 등록된 `ZPL_TO_NODE` 변환 함수를 호출해 `ChildLabelNode`를 생성하고 `renderLabel`에 전달. 호스트 요소(`div` 등)는 에러 발생
- `renderReactElementAsync`, `toLabelNodeAsync`: `printAsync()` 경로에서 비동기 컴포넌트의 완료 값으로 트리 전개. `renderReactElement`는 비동기 컴포넌트에서 에러 발생
- **컴포넌트 호출**: 호출 중 React 내부 dispatcher를 교체해 훅 호출을 차단. `findDispatcherSlot`이 필드를 찾지 못하면 교체하지 않음. 비동기 컴포넌트는 첫 `await` 이전까지만 교체. React 메이저 버전 지원 범위를 확장할 때는 dispatcher 필드 위치를 확인
- **전개 깊이**: 컴포넌트와 Fragment를 전개할 때마다 깊이가 증가하며, `MAX_DEPTH`를 초과하면 에러 발생. 최상위 전개와 라벨 내부 순회는 각각 별도로 계산

## 규칙

- Props는 zpl-core의 CoreProps에서 파생. children을 받는 컴포넌트는 `WithChildren<CoreProps>`, 도형은 CoreProps 그대로 사용
- 층 추가나 순서 변경 시 이 문서와 `.oxlintrc.json`을 같은 커밋에서 수정

## 컴포넌트 추가 절차

1. `src/components/<이름>/`에 컴포넌트 파일과 `types.ts` 추가
2. 컴포넌트 반환 타입을 `ReactElement`로 명시: 생략 시 `.d.ts`가 `react/jsx-runtime`의 `JSX`를 참조해 `@types/react` 18.2.6 미만에서 에러 발생
3. 컴포넌트에 `displayName` 지정, `registerToNode`로 변환 함수 등록
4. `src/components/index.ts`에서 컴포넌트와 Props를 이름 지정 방식으로 export
5. `docs/docs/guide/react-zpl-api/`에 컴포넌트 문서 페이지를 추가하고, 같은 폴더의 `_meta.json`에 등록
   - 누락하면 `pnpm check:consistency` 실패

```tsx
// components/Text/Text.tsx
export const Text = ({ children }: TextProps): ReactElement => <span>{children}</span>;
Text.displayName = 'Text';

registerToNode(Text, ({ children, ...rest }) => ({
  type: 'text',
  props: { text: toText(Text.displayName, children), ...rest },
}));
```
