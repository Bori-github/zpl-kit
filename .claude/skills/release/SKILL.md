---
name: release
description: zpl-core, react-zpl npm 배포 및 playground, 문서 사이트 배포 전체 실행 — 상태 확인 → 버전 결정 → 버전 변경 PR 및 머지 → 배포 전 점검 → 태그 push → 결과 확인. 중단된 배포는 재개 지점을 판별해 이어서 진행한다.
disable-model-invocation: true
argument-hint: '[zpl-core|react-zpl|playground|docs] [버전, 생략 시 제안]'
---

"$ARGUMENTS" 배포를 진행한다.

`<패키지>/v<버전>` 태그를 push하면 별도 승인 없이 배포가 시작된다. `<패키지>`는 배포 대상 이름이다. 대상별 차이는 「대상별 정보」에서 정의하고, 각 단계에서는 해당 항목을 참조한다.

## 대상별 정보

### zpl-core, react-zpl

- 경로: `apps/<패키지>`
- 배포 워크플로: `publish-npm-<패키지>.yml`. 테스트 및 npm 발행 수행. 버전에 `-`가 포함되면 `rc`, 포함되지 않으면 `latest` 태그로 발행
- GitHub Release: 생성
- 변경 확인 경로: `apps/<패키지>`
- 완료 확인: `npm view @zpl-kit/<패키지>@<버전> version`으로 발행 여부 확인. 발행 직후에는 npm 조회에 반영되기까지 시간이 걸릴 수 있음. 반영 전에는 워크플로 로그에 `+ @zpl-kit/<패키지>@<버전>` 줄이 있으면 발행 완료로 판단하고 몇 분 뒤 재확인
- 배포 전 점검: 4단계 명령으로 pack을 실행하고 게시 파일을 npm `latest`와 비교. 파일 수나 크기가 다르면 원인 기록
- 실패 복구: npm 발행 전 실패하면 실패한 워크플로 재실행, 수정 PR, 새 버전 발행 중 선택. 동일 커밋에서는 같은 실패가 반복될 수 있음. 발행 후 실패하면 실패한 워크플로만 재실행
- 유의사항: 배포를 되돌릴 수 없으며 동일 버전 재발행 불가

### playground

- 경로: `apps/playground`
- 배포 워크플로: `deploy-playground.yml`. 빌드 및 Vercel 프로덕션 배포
- GitHub Release: 생성
- 변경 확인 경로: `apps/playground`, `apps/zpl-core`(저장소 소스로 함께 빌드)
- 완료 확인: 태그의 배포 워크플로 실행 성공, https://zpl-kit-playground.vercel.app/ 의 HTTP 200 응답, 이번 변경 사항(번들 내 새 문구 등) 반영 여부 확인
- 배포 전 점검: `apps/zpl-core/dist`, `apps/react-zpl/dist`, `apps/playground/dist`를 삭제한 뒤 배포 워크플로의 Build 단계 명령 실행
- 실패 복구: 일시적인 실패는 동일 태그의 실행을 `gh run rerun <run id>`로 재실행. 그 외의 실패는 원인을 수정한 PR을 머지한 뒤 새 버전으로 2단계부터 진행

### docs

- 경로: `docs`
- 배포 워크플로: `deploy-docs.yml`. 빌드 및 GitHub Pages 배포
- GitHub Release: 생성하지 않음
- 변경 확인 경로: `docs`, `apps/react-zpl`, `apps/zpl-core`(저장소 소스로 함께 빌드)
- 완료 확인: 태그의 배포 워크플로 실행 성공, https://bori-github.github.io/zpl-kit/ 의 HTTP 200 응답, 이번 변경 사항(새 페이지 등) 반영 여부 확인
- 배포 전 점검: `docs/doc_build`를 삭제한 뒤 배포 워크플로의 Build docs 단계 명령 실행
- 실패 복구: playground와 동일

## 실행 주체

| 단계                    | 실행 주체   | 중단 조건                                                       |
| ----------------------- | ----------- | --------------------------------------------------------------- |
| 1. 상태 확인            | 에이전트    | gh 로그인 실패, 작업 트리 변경 사항 존재, 배포할 변경 사항 없음 |
| 2. 버전 결정            | 사용자 확인 | 사용자 확인 전                                                  |
| 3. 버전 변경 PR 및 머지 | 에이전트    | `<경로>/package.json` 외 파일 변경, 체크 실패, 관리자 권한 없음 |
| 4. 배포 전 점검         | 에이전트    | 없음. 점검 결과는 5단계에서 제시                                |
| 5. 태그 push            | 사용자 확인 | 사용자 확인 전, push 거부                                       |
| 6. 결과 확인            | 에이전트    | 워크플로 실패                                                   |

- 작업 중단 시 원인과 현재 단계를 사용자에게 알림

## 1. 상태 확인

```sh
gh auth status
gh api repos/{owner}/{repo} --jq .permissions.admin
git fetch origin --tags
git status --short
git -c versionsort.suffix=-rc tag --list '<패키지>/v*' --sort=-v:refname | head -1
git show origin/main:<경로>/package.json | grep '"version"'
git log <최신 태그>..origin/main --format='%h %s%n%b' -- <변경 확인 경로>
gh pr list --state open --search 'head:chore/release-<패키지>-' --json number,headRefName
```

- `gh auth status` 실패 시 작업 중단 후 `gh auth login` 요청
- 관리자 권한이 없으면(`false`) 3단계에서 PR만 생성하고 작업 중단. 태그 생성은 관리자 권한 필요
- 작업 트리에 변경 사항이 있으면 작업 중단
- `<버전>` 태그가 존재하면 「완료 확인」 실행. GitHub Release를 생성하는 대상은 `gh release view <패키지>/v<버전>`으로 Release 존재 여부도 확인
- 아래 표를 위에서부터 확인하고, 처음으로 조건에 해당하는 상태의 단계부터 진행
- `<버전>`은 `origin/main`의 `package.json`에 명시된 버전 기준

| 상태                                                              | 시작 단계                      |
| ----------------------------------------------------------------- | ------------------------------ |
| `<버전>` 태그가 존재하지만 「완료 확인」에 실패                   | 6단계                          |
| GitHub Release를 생성하는 대상에서 `<버전>` 태그의 Release가 없음 | 6단계(`release.yml` 결과 확인) |
| `chore/release-<패키지>-<버전>` PR이 열려 있음                    | 3단계 체크 대기                |
| `<버전>`이 최신 태그보다 높고 해당 버전의 태그가 없음             | 4단계                          |
| `<버전>`이 최신 태그 버전과 같음                                  | 2단계                          |

- 2단계부터 시작하는 경우 최신 태그 이후 「변경 확인 경로」에 변경 사항이 없으면 작업 중단. 단, 2단계에서 동반 배포 대상으로 정한 대상은 진행

## 2. 버전 결정 (사용자 확인 필요)

아래 내용을 한 번에 제시하고 사용자 확인을 받는다. 이 확인은 3단계의 커밋, push, PR 생성 및 머지까지 승인한 것으로 간주한다.

- 최신 태그 이후 커밋 목록 및 제안 버전
  - 1.0.0 이상: `!` 또는 `BREAKING CHANGE`가 있으면 major, `feat`이 있으면 minor, 나머지는 patch
  - 0.x: `!`, `BREAKING CHANGE`, `feat` 중 하나라도 있으면 minor, 나머지는 patch. 1.0.0으로 올리는 것은 사용자가 지정한 경우에만 허용
- 동반 배포 여부 및 대상별 버전
  - **zpl-core 배포**
    - react-zpl의 `workspace:^`는 npm 발행 시 `^<zpl-core 버전>`으로 변경
    - 새 zpl-core 버전이 `npm view @zpl-kit/react-zpl dependencies`에 표시된 의존성 범위를 벗어나면 react-zpl도 배포. 예: `^0.1.2`는 `0.2.0`을 포함하지 않음
  - **react-zpl 배포**
    - react-zpl에 영향을 주는 변경이 zpl-core에 있으면 zpl-core를 먼저 배포. 그 외에는 react-zpl만 별도 배포
    - 다음에 해당하면 react-zpl에 영향을 주는 변경으로 판단
      - `origin/main`의 zpl-core 버전이 npm 최신 버전과 다름. react-zpl의 `workspace:^`는 발행 시 저장소 버전 기준으로 변경
      - npm에 발행된 zpl-core 기준으로 `origin/main`의 react-zpl 타입 검사 시 오류 발생. 「react-zpl 단독 배포 검사」 명령 사용
      - 최신 `react-zpl/v*` 태그 이후 react-zpl 커밋이 아직 발행하지 않은 zpl-core 동작에 의존
    - 발행된 react-zpl은 npm에 발행된 zpl-core를 설치하므로, 아직 발행하지 않은 변경 사항은 사용할 수 없음

  - **playground, docs 배포**
    - 생성 코드나 문서에서 아직 발행하지 않은 zpl-core 또는 react-zpl 기능을 사용하면 해당 패키지를 먼저 배포
  - **배포 순서**
    - 여러 대상을 배포할 때는 대상마다 버전 변경 PR, 머지 커밋, 태그를 별도로 생성
    - 각 대상의 버전은 이 단계에서 확인한 값 사용

- 승인 이후 배포 대상이나 버전이 변경되면 재확인 요청

### react-zpl 단독 배포 검사

`{S}`는 스크래치패드 경로. 검사 후 3단계에서 `origin/main` 기준 브랜치를 새로 생성하므로 detached HEAD 상태로 유지해도 됨

```sh
git fetch origin
git switch --detach origin/main
pnpm install --frozen-lockfile
git show origin/main:apps/zpl-core/package.json | grep '"version"'
v=$(npm view @zpl-kit/zpl-core version)
mkdir -p {S}/zpl-core-npm
npm pack -q @zpl-kit/zpl-core@$v --pack-destination {S}/zpl-core-npm >/dev/null
tar xzf {S}/zpl-core-npm/zpl-kit-zpl-core-$v.tgz -C {S}/zpl-core-npm
cat > {S}/zpl-core-npm/tsconfig.json <<EOF
{
  "extends": "$PWD/apps/react-zpl/tsconfig.json",
  "compilerOptions": { "paths": { "@zpl-kit/zpl-core": ["{S}/zpl-core-npm/package/dist/index.d.ts"] } },
  "include": ["$PWD/apps/react-zpl/src"]
}
EOF
apps/react-zpl/node_modules/.bin/tsc -p {S}/zpl-core-npm/tsconfig.json
```

## 3. 버전 변경 PR 및 머지

```sh
git fetch origin
git switch -c chore/release-<패키지>-<버전> origin/main
```

- `<경로>/package.json`의 `version`만 변경
- 커밋 메시지: `chore(release): <패키지> <버전>`
- PR
  - `pr` 스킬의 본문 템플릿 사용, 라벨은 `chore`로 지정
  - 초안 확인 없이 생성

```sh
gh pr diff <PR 번호> --name-only
gh pr checks <PR 번호> --required --watch --fail-fast
gh pr merge <PR 번호> --squash --delete-branch
gh pr view <PR 번호> --json mergeCommit --jq .mergeCommit.oid
```

- `<경로>/package.json` 외 파일의 변경 사항이 있으면 작업 중단
- 체크가 아직 등록되지 않아 `gh pr checks`가 실패하면 재실행
- 필수 체크 실패 시 머지하지 않고 작업 중단
- 마지막 명령으로 확인한 머지 커밋을 4, 5단계에서 사용
- 4단계부터 재개하는 경우 다음 명령으로 머지 커밋 확인

```sh
git log -1 --format=%H --fixed-strings --grep='chore(release): <패키지> <버전>' origin/main
```

## 4. 배포 전 점검

3단계의 머지 커밋에서 「배포 전 점검」을 실행한다.

zpl-core, react-zpl은 아래 명령을 사용한다. 빌드(tsdown)가 `dist`를 비운 뒤 결과물을 생성한다.

```sh
git fetch origin
git switch --detach <머지 커밋>
pnpm install --frozen-lockfile
pnpm build:libs
pnpm --filter @zpl-kit/<패키지> pack --pack-destination {S}
tar -tzf {S}/zpl-kit-<패키지>-<버전>.tgz
npm view @zpl-kit/<패키지>@latest dist.fileCount dist.unpackedSize
```

- `{S}`는 스크래치패드 경로
- playground, docs는 「배포 전 점검」에 정의된 대상별 명령 사용
- 1단계에서 `apps/zpl-core` 변경이 있으면 `verify-zpl` 스킬 실행. 통과 기준을 만족하지 않으면 5단계로 진행하지 않음

## 5. 태그 push (사용자 확인 필요)

아래 내용을 한 번에 제시하고 사용자 확인을 받은 뒤 실행한다.

- 패키지, 버전, npm 태그(`latest` 또는 `rc`. zpl-core, react-zpl만 해당)
- 대상별 「유의사항」
- 태그 대상
  - 3단계에서 확인한 머지 커밋 사용
  - 이후 PR이 추가로 머지됐을 수 있으므로 `main` HEAD는 사용하지 않음
- 4단계 점검 결과

```sh
git tag <패키지>/v<버전> <머지 커밋>
git push origin <패키지>/v<버전>
```

- 태그 생성은 저장소 규칙상 관리자 권한 필요
- push 거부 시 작업 중단

## 6. 결과 확인

```sh
gh run list --workflow <배포 워크플로> --branch <패키지>/v<버전> --limit 1
gh run watch <run id> --exit-status
```

- `gh run list` 결과가 비어 있으면 워크플로 실행이 등록될 때까지 재조회
- 대상별 「완료 확인」 실행
- GitHub Release를 생성하는 대상은 `release.yml` 실행과 `gh release view <패키지>/v<버전>`도 같은 방식으로 확인
- 실패 시 작업 중단. 처리 방법은 대상별 「실패 복구」를 참고해 사용자가 결정
- 배포 대상이 남아 있으면 다음 대상의 3단계부터 진행
- 모든 배포 완료 후 `git switch main`

## 하지 않는 것

- 4단계 점검 생략
- 워크플로 검사 생략
