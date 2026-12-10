## 아키텍처

```
src/
├── components/     컴포넌트별 폴더. 컴포넌트 파일, types.ts
└── shared/         toNode.ts, nodeType.ts, render.ts, toText.ts, types.ts
```

허용 대상에 없는 폴더와 패키지는 import 금지.

| 층            | 기준                                 | import 허용 대상                |
| ------------- | ------------------------------------ | ------------------------------- |
| `components/` | 사용자가 JSX로 작성하는 컴포넌트인가 | `shared/*`, `@zpl-kit/zpl-core` |
| `shared/`     | 둘 이상의 컴포넌트가 사용하는가      | `@zpl-kit/zpl-core`, `react`    |

## 렌더링 흐름

- 컴포넌트: JSX 위치만 표시. 실제 변환은 `ZplLabel.print()`
- `renderReactElement`: ReactDOM 없이 함수 컴포넌트를 직접 호출해 트리를 전개. 사용자 정의 컴포넌트는 zpl-kit 컴포넌트를 찾을 때까지 재귀로 전개
- `toLabelNode`: 컴포넌트에 등록된 `ZPL_TO_NODE` 변환 함수를 호출해 `ChildLabelNode`를 생성하고 `renderLabel`에 전달

## 규칙

- Props는 zpl-core의 CoreProps에서 파생. children을 받는 컴포넌트는 `WithChildren<CoreProps>`, 도형은 CoreProps 그대로 사용
- 컴포넌트 추가 시 `shared/` 수정 금지
- 둘 이상의 컴포넌트가 사용하게 된 코드는 `shared/`로 이동
- 층 추가나 순서 변경 시 이 문서와 `.oxlintrc.json`을 같은 커밋에서 수정

## 컴포넌트 추가 절차

1. `src/components/<이름>/`에 컴포넌트 파일과 `types.ts` 추가
2. 컴포넌트에 `displayName`과 `ZPL_TO_NODE` 변환 함수 등록
3. `src/components/index.ts`에서 컴포넌트와 Props를 이름 지정 방식으로 export

```tsx
// components/Text/Text.tsx
export const Text = ({ children }: TextProps) => <span>{children}</span>;
Text.displayName = 'Text';

const toNode = ({ children, ...rest }: TextProps): ChildLabelNode => ({
  type: 'text',
  props: { text: toText('Text', children), ...rest },
});
Text[ZPL_TO_NODE] = toNode;
```
