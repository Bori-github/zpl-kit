## 아키텍처

```
src/
├── label/          renderLabel, 라벨 전용 명령, node.ts
├── renderers/      노드 종류별 폴더. render.ts, types.ts, 전용 commands.ts, constants.ts
└── shared/         commands/, constants/, types/, utils/
```

허용 대상에 없는 폴더와 패키지는 import 금지.

| 층           | 기준                                   | import 허용 대상                             |
| ------------ | -------------------------------------- | -------------------------------------------- |
| `label/`     | 자식 노드를 조합해 라벨을 완성하는가   | `renderers/*`, `shared/*`                    |
| `renderers/` | 노드 한 종류를 ZPL 문자열로 변환하는가 | `shared/*`. 다른 렌더러 폴더와 `label/` 금지 |
| `shared/`    | 둘 이상의 폴더가 사용하는가            | `shared/` 안의 다른 폴더                     |

## 렌더링 흐름

- 명령 함수: ZPL 명령 하나를 문자열로 생성. `fieldOrigin` → `^FO`
- render 함수: 노드 하나를 받아 명령 여러 개를 연결. `shared/utils`의 `assertInRange`, `assertValue.ts`(정수 범위, 허용 값 목록, boolean)로 입력 검사
- `renderLabel`: 라벨 전역 설정(기본 글꼴, 방향)으로 `ZplElementContext`를 생성해 자식 렌더러에 전달. `renderChildNode`가 노드 종류별로 분기

## 규칙

- `react` import 금지
- 렌더러 폴더 하나에 그 노드의 render 함수, CoreProps 타입, 그 노드만 사용하는 명령과 상수를 배치
- 명령 함수 하나는 ZPL 명령 하나. 다른 명령 조합 금지
- 두 번째 렌더러가 사용하게 된 명령과 상수는 `shared/`로 이동
- 층 추가나 순서 변경 시 이 문서와 `.oxlintrc.json`을 같은 커밋에서 수정

## 노드 종류 추가 절차

1. `src/renderers/<이름>/`에 `render.ts`, `types.ts` 추가. 전용 명령이 있으면 `commands.ts` 추가
2. `src/label/node.ts`의 `ChildLabelNode` 합집합과 `renderChildNode` 분기에 추가
3. `src/index.ts`에서 render 함수와 CoreProps를 export
   - `tests/core/numericProps.test.tsx`, `tests/core/stringProps.test.tsx`의 `CASES`에 추가. 누락하면 `pnpm test` 실패
4. `docs/docs/guide/zpl-core-api/`에 render 함수 문서 페이지를 추가하고, 같은 폴더의 `_meta.json`에 등록
   - 누락하면 `pnpm check:consistency` 실패
