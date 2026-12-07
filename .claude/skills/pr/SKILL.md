---
name: pr
description: 현재 브랜치로 Pull Request를 생성할 때 사용한다. PR 템플릿 작성, 규모 확인, 공개 패키지 영향 판정을 포함한다. 사용자가 "PR", "PR 올려줘", "PR 만들어줘", "풀리퀘스트", "풀 리퀘스트", "풀리퀘"라고 하면 이 스킬을 사용한다.
argument-hint: '[base 브랜치 — 생략 시 main]'
---

# Pull Request

현재 브랜치의 변경으로 Pull Request를 생성한다. 규칙의 단일 출처는 아래 파일이며, 이 스킬은 규칙을 재정의하지 않고 실행 절차만 정의한다.

- 제목 형식: `.claude/skills/commit/SKILL.md`
- 본문 구조: `.github/pull_request_template.md`

## 절차

1. **base 결정** — 인자로 받은 브랜치, 인자가 없으면 `main`. `origin/<base>`가 존재하면 이를 비교 기준으로 사용. 현재 브랜치가 base와 같으면 생성할 변경이 없음을 알리고 중단
2. **변경 내역 수집**
   - `git log origin/<base>..HEAD --oneline` — 커밋 목록으로 변경 의도 파악
   - `git diff origin/<base>..HEAD --stat` — 변경 파일 목록
   - 커밋 본문에서 설계 결정과 계획 대비 변경 사항 확인
3. **규모 확인** — `sh .lefthook/check-work-scope.sh push` 실행. 목표치를 초과하면 PR 생성 전에 분할 방안 제안(예: 설정 변경이나 리팩터링 같은 선행 변경을 별도 PR로 분리). 상한 초과는 `pre-push` 훅이 차단. 규칙은 `.claude/rules/workflow/work-scope.md`
4. **본문 작성** — `.github/pull_request_template.md`를 읽고 diff와 커밋을 근거로 각 섹션 작성
   - **검증**, **공개 패키지 영향** 두 섹션은 필수 작성 — diff에 포함되지 않는 정보
   - 근거가 불확실하면 추측하지 않고 사용자에게 확인
   - diff와 커밋으로 확인 가능한 내용은 중복 작성 금지(의도, 제외 항목, 검증 결과 위주)
   - 해당 사항이 없는 섹션은 삭제하지 않고 "없음" 기재
5. **제목** — 변경의 주된 성격으로 type 결정. 형식은 commit 스킬을 따름
6. **범위 체크** — 템플릿의 범위 목록을 `git diff --stat` 경로와 대조해 체크. 근거 없는 체크 금지
7. **공개 패키지 영향** — 템플릿 항목별 판정 기준
   - 공개 API 변경: 두 패키지의 `src/index.ts`와 재export 경로의 diff로 판단
   - ZPL 출력 변경: 이 저장소의 breaking change 판정 기준
   - 버전 및 태그
     - `zpl-core/vX.Y.Z`, `react-zpl/vX.Y.Z`: 태그 push가 npm 배포 워크플로를 실행
     - `docs/vX.Y.Z`: 태그 push가 문서 배포 워크플로를 실행
8. **검증** — `pnpm verify` 실행. 실행하지 못했으면 그 사유를 기록. 통과 여부 추정 기록 금지
9. **라벨** — `gh label list`로 조회한 저장소 라벨 중에서 선택. 적합한 라벨이 명확하지 않으면 임의로 선택하지 않고 사용자에게 확인
10. **다이어그램(mermaid)** — 기본적으로 **포함하지 않음**. 변경 이해에 필요하지 않은 다이어그램은 리뷰 비용만 증가. 렌더링 파이프라인(React 트리 → `LabelRootNode` → ZPL 문자열)의 흐름 자체가 변경된 PR에 한해 `flowchart` 하나를 본문에 포함
11. **생성** — 초안(제목, 본문, 라벨) 제시 후 실행
    - 원격 저장소에 브랜치가 없으면 먼저 `git push -u origin <branch>` 실행
    - `gh pr create --base <base> --title "…" --body "…" --assignee @me` 실행 후 필요 시 `gh pr edit --add-label <label>`
    - 담당자는 `@me`로 지정 — 계정명 하드코딩 금지

## 규칙

- **push, PR 생성, 라벨 지정 등 외부 시스템 변경 작업은 사전 승인 필수**. 승인 전 실행 금지
- 저장소 식별자(GitHub 계정, URL)를 본문에 하드코딩 금지
