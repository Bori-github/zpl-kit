## 패키지 의존 관계

화살표는 import 방향이다. 데이터 변환도 같은 방향으로 진행된다.

```mermaid
graph TD
  consumers["docs, tests"]
  playground["apps/playground"]
  react["react-zpl<br/>JSX 트리 → LabelRootNode"]
  core["zpl-core<br/>LabelRootNode → ZPL 문자열 (^XA … ^XZ)"]
  consumers --> react
  consumers --> core
  playground --> core
  react --> core
```

- 발행 패키지: `apps/react-zpl`(`@zpl-kit/react-zpl`), `apps/zpl-core`(`@zpl-kit/zpl-core`)
- `tests/*`: 두 패키지의 테스트 패키지. 구성은 `tests/AGENTS.md`

## 스크립트

```sh
pnpm build:libs          # zpl-core, react-zpl 빌드 (test, type-check 선행 실행)
pnpm verify              # 전체 검사 (scripts.verify)
pnpm check:consistency   # 노드 종류별 컴포넌트, export별 API 문서 페이지 및 docs 등록 누락 검사
pnpm lint                # oxlint 실행
```

- 테스트는 두 패키지의 `dist`를 대상으로 실행
  - `pnpm test`, `pnpm type-check`를 거치지 않고 직접 실행(`exec vitest`, `test:watch`)하는 경우, `src` 변경 사항을 반영하려면 먼저 `build:libs`를 실행

## 단일 출처

- 같은 내용은 한 문서에만 작성. 다른 문서는 경로로 참조
- 루트 `AGENTS.md`는 저장소 전체 규칙만 작성. 패키지 상세는 해당 패키지의 `AGENTS.md`에만 작성
