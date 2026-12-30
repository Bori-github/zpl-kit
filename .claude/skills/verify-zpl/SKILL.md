---
name: verify-zpl
description: zpl-core가 생성한 ZPL을 Labelary로 렌더링해 프린터가 해석한 결과를 PNG와 경고로 확인한다. 렌더러나 명령 함수를 변경한 뒤, 릴리즈 전, 문자열 비교 테스트로 확인할 수 없는 인쇄 결과를 확인할 때 사용한다.
---

# verify-zpl

zpl-core의 ZPL 출력을 Labelary API(프린터 동작을 재현하는 외부 서비스)로 렌더링해 확인한다. 실행 도구는 `tests/core/preview.mjs`다.

- 검증 대상: `renderLabel`이 생성한 ZPL을 프린터가 어떻게 해석하는가
- 대상 밖: `apps/playground` 웹 UI. 브라우저로 확인하는 별도 표면이며 이 스킬에서 다루지 않음

## 실행 준비

```sh
pnpm --filter @zpl-kit/zpl-core build
```

- `preview.mjs`가 `@zpl-kit/zpl-core`의 `dist`를 사용하므로 소스 변경 후 매번 빌드
- 파일 수정 시각으로 `dist`가 최신인지 판단하지 않음. `git switch`, `git pull`도 수정 시각을 변경함

## 사전 점검

```sh
curl -s -o /dev/null -w "%{http_code}\n" -X POST \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  --data '^XA^FO0,0^GB10,10,1^FS^XZ' \
  https://api.labelary.com/v1/printers/8dpmm/labels/2x1/0/
```

- `200`이면 진행. `429`면 1분 뒤 재시도, 그 외에는 네트워크 상태를 보고하고 중단
- 필드가 없는 `^XA^XZ`는 0번 라벨이 없어 `404` 응답

## 실행

```sh
OUT="${TMPDIR:-/tmp}/zpl-kit-verify/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$OUT"
set -o pipefail
pnpm --filter @zpl-kit/tests-core preview "$PWD/.claude/skills/verify-zpl/cases.mjs" "$OUT" 2>&1 | tee "$OUT/run.log"
echo "exit=$?"
```

- 저장소 루트에서 실행. 라벨 목록 경로는 절대 경로로 전달(`preview.mjs`는 `tests/core`에서 실행됨)
- 기본 라벨 목록: 같은 폴더의 `cases.mjs`. 노드 12종을 599x399 도트 라벨 하나에 배치
- 변경한 기능만 확인할 때는 `features/`의 해당 파일에 따라 scratchpad에 라벨 목록을 작성해 전달
- 동시에 두 번 실행하지 않음. Labelary가 연속 요청에 `429`를 응답하므로 `preview.mjs`가 요청 사이에 1초 대기

## 증거

`$OUT`에 남는 파일:

| 파일       | 내용                                    |
| ---------- | --------------------------------------- |
| `<키>.zpl` | 렌더링한 ZPL                            |
| `<키>.png` | Labelary 렌더링 결과                    |
| `run.log`  | HTTP 상태, ZPL, `X-Warnings`, 오류 본문 |

통과 기준:

- `exit=0`. `preview.mjs`는 HTTP 오류나 `X-Warnings` 헤더가 있으면 1로 종료
- `$OUT`의 PNG 수가 라벨 목록의 키 수와 같음. 빈 라벨 목록도 `exit=0`으로 끝남
- 라벨 목록에 넣은 노드가 PNG에 모두 보임. `renderLabel`은 알 수 없는 `type`의 노드를 에러 없이 생략함
- `<키>.png`를 Read로 열어 `features/`의 해당 파일에 적힌 확인 항목과 대조. 종료 코드만으로 통과 판단하지 않음
- 결과가 Zebra 공식 문서와 다르면 코드를 Labelary 결과에 맞추지 않고 차이를 보고

## 정리

- `$OUT`은 삭제하지 않음. 보고에 `$OUT` 경로를 포함
- scratchpad에 작성한 라벨 목록만 삭제

## 주의

- ZPL이 외부 서비스로 전송됨. 테스트용 값만 사용
- `preview.mjs`는 라벨 크기(599x399 도트)를 고정하고 `children`만 받음. 라벨 속성(방향, 원점, 인코딩)은 `features/label-settings.md`의 방법으로 확인
