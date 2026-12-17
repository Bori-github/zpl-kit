---
name: release
description: zpl-core, react-zpl npm 배포 전체 실행 — 상태 확인 → 버전 결정 → 버전 변경 PR, 머지 → 게시 파일 점검 → 태그 push → 결과 확인. 중단된 배포는 재개 지점을 판별해 이어서 진행한다.
disable-model-invocation: true
argument-hint: '[zpl-core|react-zpl] [버전, 생략 시 제안]'
---

"$ARGUMENTS" 배포를 진행한다.

`<패키지>/v<버전>` 태그를 push하면 배포가 시작된다. 승인 단계 없이 바로 발행되므로 태그를 push한 뒤에는 되돌릴 수 없다.

| 워크플로                   | 동작                                                                                                |
| -------------------------- | --------------------------------------------------------------------------------------------------- |
| `publish-npm-<패키지>.yml` | 테스트, 태그와 `package.json` 버전 대조, npm 발행. 버전에 `-`가 있으면 `rc`, 없으면 `latest`로 발행 |
| `release.yml`              | 태그와 `package.json` 버전 대조, GitHub Release 생성                                                |

## 실행 주체

| 단계                  | 실행        | 중단하는 경우                                                     |
| --------------------- | ----------- | ----------------------------------------------------------------- |
| 1. 상태 확인          | 에이전트    | gh 로그인 안 됨, 작업 트리에 변경 있음, 배포할 변경 없음          |
| 2. 버전 결정          | 사용자 확인 | 확인 전                                                           |
| 3. 버전 변경 PR, 머지 | 에이전트    | `package.json` 말고 다른 파일이 바뀜, 체크 실패, 관리자 권한 없음 |
| 4. 게시 파일 점검     | 에이전트    | 없음. 결과는 5단계에서 제시                                       |
| 5. 태그 push          | 사용자 확인 | 확인 전, push 거부                                                |
| 6. 결과 확인          | 에이전트    | 워크플로 실패                                                     |

- 중단하면 원인과 현재 단계를 사용자에게 알린다.

## 1. 상태 확인

```sh
gh auth status
gh api repos/{owner}/{repo} --jq .permissions.admin
git fetch origin --tags
git status --short
git -c versionsort.suffix=-rc tag --list '<패키지>/v*' --sort=-v:refname | head -1
git show origin/main:apps/<패키지>/package.json | grep '"version"'
npm view @zpl-kit/<패키지> versions --json
git log <최신 태그>..origin/main --format='%h %s%n%b' -- apps/<패키지>
gh pr list --state open --search 'head:chore/release-<패키지>-' --json number,headRefName
```

- `gh auth status`가 실패하면 중단하고 `gh auth login`을 요청
- 관리자 권한이 없으면(`false`) 3단계에서 PR만 만들고 중단. 태그 생성은 관리자만 가능
- 작업 트리에 변경이 있으면 중단
- 아래 표를 위에서부터 확인해, 처음 해당하는 상태의 단계부터 시작. `<버전>`은 `origin/main`의 `package.json` 버전

| 상태                                                          | 시작 단계                      |
| ------------------------------------------------------------- | ------------------------------ |
| `<버전>` 태그가 있고 npm에 발행되지 않음                      | 6단계                          |
| `<버전>` 태그가 있고 npm에는 발행됐지만 GitHub Release가 없음 | 6단계(`release.yml` 결과 확인) |
| `chore/release-<패키지>-<버전>` PR이 열려 있음                | 3단계 체크 대기                |
| `<버전>`이 최신 태그보다 높고 `<버전>` 태그가 없음            | 4단계                          |
| `<버전>`이 최신 태그 버전과 같음                              | 2단계                          |

- 2단계로 시작할 때 최신 태그 이후 `apps/<패키지>`에 변경이 없으면 중단. 단, 2단계에서 동반 배포로 정한 패키지는 진행

## 2. 버전 결정 (사용자 확인 필요)

아래 내용을 한 번에 보여주고 확인을 받는다. 이 확인으로 3단계의 커밋, push, PR 생성, 머지까지 승인한 것으로 본다.

- 최신 태그 이후 커밋 목록과 제안 버전
  - 1.0.0 이상: `!`나 BREAKING CHANGE가 있으면 major, `feat`이 있으면 minor, 나머지는 patch
  - 0.x: `!`, BREAKING CHANGE, `feat` 중 하나라도 있으면 minor, 나머지는 patch. 1.0.0으로 올리는 것은 사용자가 정한 경우에만
- 동반 배포 여부와 패키지별 버전
  - zpl-core를 배포할 때: react-zpl의 `workspace:^`는 발행할 때 `^<zpl-core 버전>`으로 바뀐다. 새 zpl-core 버전이 `npm view @zpl-kit/react-zpl dependencies`의 범위를 벗어나면 react-zpl도 배포. 예: `^0.1.2`는 `0.2.0`을 포함하지 않음
  - react-zpl을 배포할 때: 최신 `zpl-core/v*` 태그 이후 `apps/zpl-core`에 변경이 있으면 zpl-core를 먼저 배포. 발행된 react-zpl은 npm에 있는 zpl-core를 설치하므로, 발행하지 않은 변경은 사용할 수 없음
  - 순서: zpl-core의 6단계가 끝나면 react-zpl을 3단계부터 진행. 버전은 이 단계에서 확인한 값을 사용

## 3. 버전 변경 PR, 머지

```sh
git fetch origin
git switch -c chore/release-<패키지>-<버전> origin/main
```

- `apps/<패키지>/package.json`의 `version`만 변경
- 커밋 메시지: `chore(release): <패키지> <버전>`
- PR: `pr` 스킬의 본문 템플릿으로 작성하고 라벨은 `chore`. 2단계에서 승인받았으므로 초안 확인 없이 생성

```sh
gh pr diff <PR 번호> --name-only
gh pr checks <PR 번호> --required --watch --fail-fast
gh pr merge <PR 번호> --squash --delete-branch
gh pr view <PR 번호> --json mergeCommit --jq .mergeCommit.oid
```

- `apps/<패키지>/package.json` 말고 다른 파일이 바뀌었으면 중단
- 체크가 아직 등록되지 않아 `gh pr checks`가 실패하면 다시 실행
- 필수 체크가 실패하면 머지하지 않고 중단
- 마지막 명령으로 얻은 머지 커밋을 4, 5단계에서 사용. 4단계부터 재개할 때는 `git log -1 --format=%H origin/main -- apps/<패키지>/package.json`으로 확인

## 4. 게시 파일 점검

머지 커밋에서 실행한다. `build`는 `dist`를 비우지 않으므로 지운 뒤 빌드한다.

```sh
git fetch origin
git switch --detach <머지 커밋>
pnpm install --frozen-lockfile
rm -rf apps/zpl-core/dist apps/react-zpl/dist
pnpm build:libs
pnpm --filter @zpl-kit/<패키지> pack --pack-destination {S}
tar -tzf {S}/zpl-kit-<패키지>-<버전>.tgz
npm view @zpl-kit/<패키지>@latest dist.fileCount dist.unpackedSize
```

- `{S}`는 스크래치패드 경로
- 파일 수나 크기가 npm latest와 다르면 원인을 기록

## 5. 태그 push (사용자 확인 필요)

아래 내용을 한 번에 보여주고 확인을 받은 뒤 실행한다.

- 패키지, 버전, npm 태그(`latest` 또는 `rc`)
- 태그 대상: 3단계의 머지 커밋. main HEAD에는 그 뒤에 머지된 PR이 들어 있을 수 있으므로 사용하지 않음
- 4단계 점검 결과: 파일 수, 크기, npm latest와의 차이

```sh
git tag <패키지>/v<버전> <머지 커밋>
git push origin <패키지>/v<버전>
```

- 태그 생성은 저장소 규칙상 관리자만 가능. push가 거부되면 중단

## 6. 결과 확인

```sh
gh run list --workflow publish-npm-<패키지>.yml --branch <패키지>/v<버전> --limit 1
gh run list --workflow release.yml --branch <패키지>/v<버전> --limit 1
gh run watch <run id> --exit-status
npm view @zpl-kit/<패키지>@<버전> version
gh release view <패키지>/v<버전>
```

- `gh run list` 결과가 비어 있으면 실행이 등록될 때까지 다시 조회
- 실패하면 중단. 처리 방법은 사용자가 결정
  - npm 발행 전에 실패: 실패한 워크플로 재실행, 수정 PR, 새 버전 중에서 결정. 같은 커밋으로는 같은 실패가 반복될 수 있음
  - npm 발행 후에 실패: 같은 버전은 다시 발행할 수 없으므로, 실패한 워크플로만 다시 실행
- 동반 배포할 패키지가 남아 있으면 그 패키지로 3단계부터 진행
- 모든 배포가 끝나면 `git switch main`

## 하지 않는 것

- 4단계 점검이나 워크플로 검사를 건너뛰기
