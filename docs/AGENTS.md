## 참고 문서

- Rspress: https://rspress.rs/llms.txt
- Rsbuild: https://rsbuild.rs/llms.txt
- Rspack: https://rspack.rs/llms.txt
- ZPL Reference: https://www.zebra.com/content/dam/zebra/manuals/printers/common/programming/zpl-zbi2-pm-en.pdf

## 구조

Rspress v2(`@rspress/core@^2.0.0`)를 사용한다.

```
docs/
├── docs/                        # 문서 콘텐츠 루트 (rspress root: 'docs')
│   ├── _nav.json                # 최상위 탭 정의
│   ├── index.mdx                # 홈 페이지 (pageType: home)
│   └── <section>/
│       └── _meta.json           # 사이드바 순서 정의 (배열)
├── doc_build/                   # 빌드 산출물. 직접 수정 금지
├── plans/                       # gitignore 대상
├── styles/index.css             # 전역 스타일 (globalStyles)
├── theme/index.tsx              # 기본 테마 확장. 홈 페이지 예제 영역
├── rspress.config.ts            # 전체 설정. nav, sidebar는 설정하지 않음
├── tsconfig.json                # theme 타입 검사용 @theme 경로 지정
└── package.json
```

## 명령

`docs/`에서 실행한다. 루트에서는 `pnpm docs:dev`, `pnpm docs:build`, `pnpm docs:preview`.

- `pnpm dev` — 문서 개발 서버 (포트 8000)
- `pnpm build` — 문서 빌드
- `pnpm preview` — 빌드 결과 미리보기

## 파일 이름 규칙

| 대상              | 규칙             | 예시               |
| ----------------- | ---------------- | ------------------ |
| 문서 페이지       | `kebab-case.mdx` | `quick-start.mdx`  |
| 스니펫, 예제 파일 | `PascalCase.tsx` | `BasicExample.tsx` |

- 문서 파일 확장자는 `.mdx`. `.md` 사용 금지

## MDX 작성 규칙

- 모든 페이지는 `# H1` 제목으로 시작
- 코드 블록에 언어 태그 필수
- 라이브 데모는 ` ```tsx live `. `@live-demo/rspress` 플러그인이 렌더링
- 내부 링크는 절대 경로 사용. 예: `/guide/quick-start`

## 네비게이션, 사이드바 수정 규칙

`_nav.json`이 최상위 탭을, `_meta.json`이 사이드바 순서를 정의한다.

### 새 페이지 추가 시

`docs/docs/<section>/_meta.json`의 배열에 파일 이름 추가. 추가하지 않으면 사이드바에 표시되지 않음

```json
["introduction", "quick-start", "new-page"]
```

### 새 섹션 추가 시

1. `docs/docs/<section>/` 디렉터리 생성
2. `docs/docs/<section>/_meta.json` 생성
3. `docs/docs/_nav.json`의 최상위 탭에 `{ text, link, activeMatch }` 항목 추가
