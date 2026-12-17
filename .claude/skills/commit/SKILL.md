---
name: commit
description: 커밋 메시지 작성과 커밋 분할에 사용한다. commitlint scope 목록과 작업 범위 상한을 적용한다. 사용자가 "커밋", "커밋해줘", "커밋 메시지"라고 하면 이 스킬을 사용한다.
---

# 커밋

## 형식

```
<type>(<scope>): <한국어 설명>

[본문]
```

제목은 명사형으로 종결한다.

| type       | 용도                     |
| ---------- | ------------------------ |
| `feat`     | 새 기능                  |
| `fix`      | 버그 수정                |
| `refactor` | 동작 변경 없는 구조 개선 |
| `docs`     | 문서                     |
| `test`     | 테스트                   |
| `chore`    | 설정, 의존성             |
| `build`    | 빌드 및 배포 설정        |
| `ci`       | CI 설정                  |
| `perf`     | 성능 개선                |
| `style`    | 서식 변경                |
| `revert`   | 이전 커밋 되돌리기       |

scope는 변경 대상 워크스페이스 또는 영역이다. 변경이 여러 영역에 걸치면 생략한다. 표에 없는 scope는 commitlint가 거부한다(`commitlint.config.js`). 표를 변경할 때는 `commitlint.config.js`의 `scope-enum`을 같은 커밋에서 수정한다.

| scope                                | 대상                          |
| ------------------------------------ | ----------------------------- |
| `zpl-core`, `react-zpl`              | `apps/` 공개 패키지           |
| `playground`                         | `apps/playground`             |
| `demo-web`, `demo-electron`          | `demos/`                      |
| `docs`                               | `docs/` 문서 사이트           |
| `tests`                              | `tests/`                      |
| `ci`, `release`, `github`, `scripts` | 워크플로, 릴리즈, 저장소 설정 |
| `claude`                             | `.claude/` 에이전트 설정      |

## 본문

- diff 요약 금지. diff로 확인할 수 없는 판단 근거만 작성
- 생략 가능

## 순서

1. `git status --short`와 `git diff`로 변경 사항 확인
   - 현재 브랜치가 `main`이면 `git switch -c <type>/<내용>`으로 브랜치 생성. 예: `feat/code128`
2. 변경을 최소 논리 단위의 커밋으로 분할. 한 커밋이 상한을 초과하면 `git add -p`로 추가 분할 (`.claude/rules/workflow/work-scope.md`)
3. 커밋 메시지 초안 제시 후 **중단**. 훅 동작 확인 목적이어도 동일. 훅 검증은 `pnpm exec lefthook run pre-commit`으로 커밋 없이 실행
4. 사용자 지시가 있을 때 `git add`와 `git commit` 실행
