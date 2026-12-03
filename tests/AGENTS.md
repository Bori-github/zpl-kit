# AGENTS.md — tests 작업 가이드

## 환경

| 항목    | 값                                                                               |
| ------- | -------------------------------------------------------------------------------- |
| 러너    | Vitest (`tests/vitest.config.ts`)                                                |
| 실행    | `tests/` 디렉터리에서 `pnpm test`                                                |
| 환경    | `node` (기본값, jsdom/happy-dom 없음)                                            |
| globals | `true` — `describe`, `it`, `expect` import 필요 없음 (하지만 명시적 import 권장) |

---

## 디렉터리 구조

- **`tests/unit/`** — 컴포넌트·명령 등 단위 테스트 (`*.test.ts`, `*.test.tsx`)
- **`tests/unit/fixtures/`** (선택) — 여러 테스트에서 공유하는 픽스처
- 루트에 `package.json`, `tsconfig.json`, `vitest.config.ts`, `AGENTS.md`

새 테스트는 `tests/unit/` 아래에 두며, 이름 규칙은 아래 표를 따른다.

---

## 파일 명명 규칙

| 대상            | 규칙                       | 예시                  |
| --------------- | -------------------------- | --------------------- |
| 컴포넌트 테스트 | `{ComponentName}.test.tsx` | `Barcode.test.tsx`    |
| command 테스트  | `{commandName}.test.tsx`   | `barcode128.test.tsx` |
| 유틸 테스트     | `{utilName}.test.tsx`      | `imageToZpl.test.tsx` |

> `.tsx` 확장자는 JSX 유무와 관계없이 통일해서 사용한다.

---

## Import 규칙

```ts
import { createElement } from 'react';
import { describe, it, expect } from 'vitest';

import { renderCircle } from '@zpl-kit/zpl-core';
import { Circle, ZplLabel } from '@zpl-kit/react-zpl';
```

- ZPL 출력은 `@zpl-kit/zpl-core`의 렌더러(예: `renderCircle`, `renderText`)와 명령 함수(예: `barcodeQR`)로 검증한다
- `@zpl-kit/react-zpl`에서는 컴포넌트를 import해 `displayName`과 `ZplLabel.print`(React 트리 전체 변환)를 검증한다
- `ZplLabel.print`에 넘길 엘리먼트는 `createElement`로 생성한다 (예: `tests/unit/ZplLabel.test.tsx`)

---

## `ZplElementContext` 픽스처

공통 컨텍스트는 `tests/unit/fixtures/context`에서 import한다.

```ts
import { defaultLabelContext } from './fixtures/context';
```

---

## 테스트 구조

각 컴포넌트 테스트는 아래 세 블록을 기본으로 구성한다.

```ts
describe('Circle', () => {
  describe('renderCircle', () => {
    // 정상 동작: 기본값, 각 prop 조합
  });

  describe('renderCircle - 검증', () => {
    // 잘못된 입력 → throw 검증
  });

  describe('displayName', () => {
    // react-zpl 컴포넌트의 displayName 고정값 확인
  });
});
```

- 정상 동작 블록은 경우별로 나눌 수 있다 (예: `renderLine - 수평선`, `renderLine - 수직선`)
- `ZplLabel`은 `renderLabel`, `print` 두 블록으로 구성한다

---

## 단언 규칙

### 전체 ZPL 문자열 비교 (기본)

ZPL 출력은 결정적(deterministic)이므로 `toBe()`로 전체 문자열을 검증한다.

```ts
expect(renderLine({ length: 100, direction: 'horizontal' })).toBe('^FO0,0^GB100,1,1,B,0^FS');
```

### 부분 포함 검증 (보조)

출력이 길거나 일부만 확인할 때만 `toContain()`을 사용한다.

```ts
expect(renderCircle({ diameter: 60, lineColor: 'W' })).toContain('^GC60,1,W^FS');
```

### 에러 검증

- 잘못된 입력은 `throw`를 기대한다
- 에러 메시지의 핵심 문장을 한국어 문자열로 지정한다
- `toThrow('문자열')`은 메시지에 문자열이 포함되는지 확인한다

```ts
expect(() => renderLine({ length: 0, direction: 'horizontal' })).toThrow(
  'length는 1 이상이어야 합니다'
);
```

### 금지 사항

- `toMatchSnapshot()` 사용 금지 — 외부 스냅샷 파일 생성을 피하고 `toBe()`로 인라인 검증
- `toMatchInlineSnapshot()` 은 ZPL 문자열이 너무 길어 `toBe()` 가독성이 떨어질 때만 허용

---

## 테스트 작성 패턴

### 컴포넌트 테스트

실제 테스트 파일을 기준 예시로 따른다.

- `tests/unit/Circle.test.tsx`: 세 블록 구성
- `tests/unit/QrCode.test.tsx`: 라벨 기본값을 상속하는 렌더러(`renderText`, `renderQrCode`)는 두 번째 인자로 `defaultLabelContext` 전달
- `tests/unit/ZplLabel.test.tsx`: `renderLabel`과 `ZplLabel.print` 검증

### 케이스 이름 규칙

- 정상 케이스: `'{prop} {값} 시 {기대 동작}'` 또는 `'기본값으로 {기대 ZPL} 생성'`
- 에러 케이스: `'{조건} 시 에러 throw'`
- 한국어로 작성

---

## 실행

```bash
# tests/ 디렉터리에서
pnpm test           # 1회 실행
pnpm test:watch     # watch 모드
pnpm test:ui        # UI 모드
pnpm test:coverage  # 커버리지
```
