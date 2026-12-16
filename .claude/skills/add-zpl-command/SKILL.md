---
name: add-zpl-command
description: ZPL 명령 하나를 zpl-core에 추가한다. Zebra 공식 문서와 다른 ZPL 라이브러리 구현으로 근거를 정리하고, 명령 함수·테스트·문서를 만든 뒤 Labelary 미리보기로 실제 출력을 확인한다.
disable-model-invocation: true
argument-hint: '[ZPL 명령, 예: ^BC]'
---

"$ARGUMENTS" 명령을 추가한다.

## 1. 근거 수집

### 공식 문서 (기준)

- `https://docs.zebra.com/us/en/printers/software/zpl-pg/c-zpl-zpl-commands/r-zpl-{명령 소문자}.html`
  - 예: `^FR` → `r-zpl-fr.html`
  - 열리지 않으면 `docs/AGENTS.md` 「참고 문서」의 ZPL Reference PDF
- 정리 항목
  - 형식(`^BQa,b,c,d,e`)과 매개변수별 허용 범위, 기본값, 생략 시 동작
  - 적용 범위: 필드 하나(`^FO`~`^FS`) 또는 라벨 전체
  - 함께 사용해야 하는 명령(예: `^BQ`는 `^FD` 필요)
  - 회전 미지원, 펌웨어 버전 제한 같은 예외

### 다른 라이브러리 구현 (비교)

| 라이브러리                                                          | 확인 위치                                                                                                                  |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| [BinaryKits.Zpl](https://github.com/BinaryKits/BinaryKits.Zpl) (C#) | 생성: `src/BinaryKits.Zpl.Label/Elements/`, 해석: `src/BinaryKits.Zpl.Viewer/CommandAnalyzers/`, 그리기: `ElementDrawers/` |
| [JSZPL](https://github.com/DanieLeeuwner/JSZPL) (TypeScript)        | `src/components/`                                                                                                          |
| [zpl](https://github.com/cod3monk/zpl) (Python)                     | `zpl/label.py`                                                                                                             |

- 비교 항목: 노출하는 매개변수, 기본값, 범위 검사, 생략 매개변수 처리
- 값이 공식 문서와 다르면 공식 문서를 따르고 차이를 보고에 기록
- 명령을 구현한 라이브러리가 없으면 "구현 없음"으로 기록

### 사용자 확인 (1회)

아래를 표로 제시하고 확인받은 뒤 2단계로 진행한다.

- 매개변수 표: 이름, 범위, 기본값, 공식 문서 근거, 다른 라이브러리와의 차이
- 배치: `apps/zpl-core/AGENTS.md` 「아키텍처」, 「규칙」 기준
  - 새 노드 종류 필요: `apps/zpl-core/AGENTS.md` 「노드 종류 추가 절차」와 `apps/react-zpl/AGENTS.md` 「컴포넌트 추가 절차」를 함께 진행
- 공개할 이름: 명령 함수, render 함수 또는 속성 이름

## 2. 명령 함수

`apps/zpl-core/AGENTS.md` 「렌더링 흐름」, 「규칙」을 따른다.

- `defineCommand`로 작성
- JSDoc 첫 줄에 명령 이름과 용도, `@see`에 1단계 공식 문서 URL

## 3. 렌더러, 컴포넌트 연결

- 라벨 전체 명령: `label/types.ts`의 `LabelCoreProps`와 `label/render.ts`에 추가
- react-zpl은 새 컴포넌트가 필요할 때만 수정

## 4. 테스트

`tests/AGENTS.md` 규칙을 따른다.

- 1단계 허용 값의 경계값과 허용 밖 값을 각각 검증
- 렌더러에 연결: 「기존 렌더러에 prop 추가」대로 정상 블록과 검증 블록에 케이스 추가
- 라벨 전체 명령: `tests/unit/ZplLabel.test.tsx`의 `renderLabel` 블록에 케이스 추가

## 5. 문서

`docs/AGENTS.md` 규칙을 따른다.

- `docs/docs/guide/zpl-core-api/`, `docs/docs/guide/react-zpl-api/`의 해당 페이지에 속성 추가

## 6. 미리보기 확인

playground 미리보기와 같은 Labelary API(`apps/playground/src/pages/playground/api/labelary.ts`)로 실제 출력을 확인한다.

```sh
pnpm build:libs

# {S}는 스크래치패드 경로로 교체. 셸 변수를 사용하면 격리 환경에서 실행이 거부됨
# tests/에서 실행해야 @zpl-kit/zpl-core를 찾음
cd tests && node --input-type=module -e "
import { renderLabel } from '@zpl-kit/zpl-core';
process.stdout.write(renderLabel({ type: 'label', props: { width: 400, height: 200 }, children: [ /* 확인할 노드 */ ] }));
" > {S}/label.zpl

# 8dpmm, 2x1인치 = 400x200 도트. X-Linter: On이면 경고가 X-Warnings 헤더로 반환됨
curl -s -D {S}/headers.txt -o {S}/label.png -H 'X-Linter: On' \
  --data-binary @{S}/label.zpl https://api.labelary.com/v1/printers/8dpmm/labels/2x1/0/
grep -i '^HTTP\|^x-warnings:' {S}/headers.txt
```

- 노드나 라벨에 연결하지 않은 명령: `renderLabel` 대신 ZPL 문자열을 직접 조립. 예: `'^XA' + fieldOrigin(…) + 새 명령(…) + fieldData('…') + '^XZ'`
- 다음 라벨까지 설정이 유지되는 명령: ZPL 두 개를 이어 보내고 URL 끝 `/0/`을 `/1/`로 바꿔 2번째 라벨 확인
- 확인할 경우: 기본값, 경계값, 1단계에서 동작 차이가 기록된 조건
- 판정
  - HTTP 200이 아니면 응답 본문의 오류 확인
  - `X-Warnings`가 있으면 실패. 형식은 `apps/playground/src/pages/playground/lib/zpl-warnings.ts`
  - `label.png`를 Read로 열어 1단계 공식 문서의 설명과 비교
- Labelary는 에뮬레이터. 공식 문서와 결과가 다르면 수정하지 않고 차이를 보고
- ZPL이 외부 서비스로 전송됨. 테스트용 값만 사용

## 7. 검증과 보고

`pnpm verify` 통과 후 보고한다.

- 1단계 확인 이후 매개변수 표의 변경분
- 변경 파일 목록과 `git diff --stat`
- 미리보기 경우별 결과: PNG 경로, `X-Warnings` 유무, 기대 동작과 일치 여부
