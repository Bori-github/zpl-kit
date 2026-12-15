## 패키지 의존 관계

화살표는 import 방향이다. 데이터 변환도 같은 방향으로 진행된다.

```mermaid
graph TD
  consumers["demos/*, docs, tests"]
  playground["apps/playground"]
  react["react-zpl<br/>JSX 트리 → LabelRootNode"]
  core["zpl-core<br/>LabelRootNode → ZPL 문자열 (^XA … ^XZ)"]
  consumers --> react
  consumers --> core
  react --> core
```

- 발행 패키지: `apps/react-zpl`(`@zpl-kit/react-zpl`), `apps/zpl-core`(`@zpl-kit/zpl-core`)
- `tests`: 두 패키지의 테스트를 포함하는 별도 패키지

## 스크립트

```sh
pnpm build:libs   # zpl-core, react-zpl 빌드. type-check, test보다 먼저 실행
pnpm verify       # build:libs → lint → format:check → type-check → test
pnpm lint         # oxlint 실행
pnpm --filter @zpl-kit/tests exec vitest run unit/Box.test.tsx   # 테스트 파일 하나만 실행
```

- zpl-core, react-zpl의 `src` 수정 후 `build:libs` 없이 type-check, test를 실행하면 수정 전 코드가 검사 대상

## 단일 출처

- 같은 내용은 한 문서에만 작성. 다른 문서는 경로로 참조
- 루트 `AGENTS.md`는 저장소 전체 규칙만 작성. 패키지 상세는 해당 패키지의 `AGENTS.md`에만 작성
