# 테스트 가이드 (tests)

## 개요

`tests/`는 `@zpl-kit/zpl-core`와 `@zpl-kit/react-zpl`의 테스트 패키지를 모아둔 폴더다. 모든 테스트는 Vitest `node` 환경에서 실행한다.

| 패키지                                  | 역할                                                             | 검증 대상                                                       | 검증 방법                                            |
| --------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------- |
| `core/` (`@zpl-kit/tests-core`)         | zpl-core 테스트 파일 및 실행 설정                                | 렌더러(`renderCircle`, `renderText`), 명령 함수(`barcodeQR`)    | 반환된 ZPL 문자열 비교                               |
| `react/` (`@zpl-kit/tests-react`)       | react-zpl 테스트 파일. 별도 실행 설정 없음                       | 컴포넌트 `displayName`, `ZplLabel.print`, `ZplLabel.printAsync` | `createElement`로 생성한 React 트리의 변환 결과 비교 |
| `react-18/` (`@zpl-kit/tests-react-18`) | `react/`의 테스트를 React 18로 실행하는 패키지. 테스트 파일 없음 | -                                                               | -                                                    |
| `react-19/` (`@zpl-kit/tests-react-19`) | `react/`의 테스트를 React 19로 실행하는 패키지. 테스트 파일 없음 | -                                                               | -                                                    |

- React 버전은 실행 패키지(`react-18/`, `react-19/`)에서 결정
- `resolve.dedupe`를 통해 `react/`의 테스트 파일과 react-zpl dist가 실행 패키지의 React를 사용하므로 `react/`에는 React를 별도로 설치하지 않음
- 단, `commonjs.test.tsx`는 `require`로 모듈을 불러오므로 `resolve.dedupe`가 적용되지 않음
  - react-zpl이 `apps/react-zpl`의 React 18을 사용하므로 `react-19/`에서는 실행하지 않음

## 실행 방법

```bash
# 루트에서 실행
pnpm test

# 파일 하나만 실행
pnpm --filter @zpl-kit/tests-core exec vitest run Box.test.tsx
pnpm --filter @zpl-kit/tests-react-18 exec vitest run Box.test.tsx
```

---

## 디렉토리 구조

```text
tests/
├── core/
│   ├── fixtures/
│   │   └── context.ts           # defaultLabelContext (라벨 기본값 픽스처)
│   ├── {ComponentName}.test.tsx # 렌더러 테스트 (Circle, Text, ZplLabel 등)
│   ├── {commandName}.test.tsx   # 명령 테스트 (barcodeQR)
│   ├── {utilName}.test.tsx      # 유틸 테스트 (escapedFieldData)
│   └── preview.mjs              # Labelary 미리보기 (`pnpm --filter @zpl-kit/tests-core preview`)
├── react/
│   ├── {ComponentName}.test.tsx # 컴포넌트 테스트 (displayName, print)
│   └── commonjs.test.tsx        # require 기반 테스트
├── react-18/
│   └── vitest.config.ts         # dir: '../react', resolve.dedupe
└── react-19/
    └── vitest.config.ts         # react-18과 같은 구성. commonjs.test.tsx 제외
```

- 확장자: JSX 사용 여부와 관계없이 `.test.tsx` 사용
- `describe`, `it`, `expect`: `vitest`에서 import

---

## 환경

### 왜 node 환경인가

- ZPL 출력 결과가 문자열이므로 DOM 불필요
- react-zpl이 ReactDOM 없이 React 트리를 직접 전개하므로 DOM 환경 불필요
- `jsdom`, `happy-dom` 미설치

> setup 파일과 공용 헬퍼는 사용하지 않는다. 공용 픽스처는 `core/fixtures/context` 하나다.

### 픽스처: `defaultLabelContext`

라벨 기본값을 상속하는 렌더러(`renderText`, `renderFieldBlock`)에는 두 번째 인자로 `defaultLabelContext` 전달이 필요하다.

```ts
import { defaultLabelContext } from './fixtures/context';

renderText({ text: 'A' }, defaultLabelContext);
```

---

## 테스트 구조

하나의 컴포넌트에 대한 테스트는 `core/`와 `react/`에 같은 파일 이름으로 나누어 작성하며, 다음 블록으로 구성한다.

```ts
// core/Circle.test.tsx
describe('Circle', () => {
  describe('renderCircle', () => {
    // 정상 동작: 기본값 및 각 prop 조합
  });

  describe('renderCircle - 검증', () => {
    // 잘못된 입력에 대한 throw 검증
  });
});

// react/Circle.test.tsx
describe('Circle', () => {
  describe('print', () => {
    // 선택 사항: 컴포넌트 고유 prop 전달 검증이 필요한 경우에만 작성
  });

  describe('displayName', () => {
    // react-zpl 컴포넌트의 displayName 고정값 검증
  });
});
```

- 명령 및 유틸 테스트: `core/`에 `describe` 하나로 구성
- 정상 동작 블록: 필요한 경우 검증 조건별로 분리 가능 (예: `renderLine - 수평선`, `renderLine - 수직선`)
- `ZplLabel` 테스트: `core/`의 `renderLabel` 블록과 `react/`의 `print`, `printAsync` 블록으로 구성

### React 트리 변환 검증 위치

| 검증 내용               | 위치                                                                                     |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| 단순 노드 변환          | `react/ZplLabel.test.tsx`의 `it.each` 표에 행 추가 (`'$label: 해당 노드 타입으로 변환'`) |
| 컴포넌트 고유 prop 전달 | `react/`의 해당 컴포넌트 테스트 파일 내 `print` 블록                                     |

### 파일별 역할

| 파일                             | 역할                                                                     |
| -------------------------------- | ------------------------------------------------------------------------ |
| `core/ZplLabel.test.tsx`         | 라벨 명령 검증                                                           |
| `react/ZplLabel.test.tsx`        | 트리 변환 공통 규칙 검증 (자식 결합, 사용자 컴포넌트, `Symbol.for` 표시) |
| `core/escapedFieldData.test.tsx` | 여러 렌더러에 걸친 공통 동작을 동작 이름 기준으로 통합                   |
| `core/numericProps.test.tsx`     | 모든 render 함수에서 숫자 prop의 NaN, Infinity, 상한 초과 값 거부 검증   |
| `core/stringProps.test.tsx`      | 모든 render 함수에서 문자열 리터럴 합집합 prop의 허용 외 값 거부 검증    |

---

## 단언 규칙

### 전체 문자열 비교

ZPL 출력은 결정적(deterministic)이므로 기본적으로 `toBe()`로 전체 문자열 비교를 수행한다.

```ts
expect(renderLine({ length: 100, direction: 'horizontal' })).toBe('^FO0,0^GB100,1,1,B,0^FS');
```

### 부분 문자열 검증

출력이 길거나 일부 내용만 확인하면 충분한 경우에만 `toContain()` 사용을 허용한다.

```ts
expect(renderCircle({ diameter: 60, lineColor: 'W' })).toContain('^GC60,1,W^FS');
```

### 에러 검증

잘못된 입력에 대한 에러 발생 여부를 검증한다. `toThrow()`에는 에러 메시지의 핵심 문장을 한국어 문자열로 지정하고, 해당 문자열의 포함 여부를 확인한다.

```ts
expect(() => renderLine({ length: 0, direction: 'horizontal' })).toThrow(
  'length는 1 이상이어야 합니다'
);
```

### 금지 사항

- `toMatchSnapshot()` 사용 금지: 외부 스냅샷 파일 대신 `toBe()`를 사용한 인라인 검증
- `toMatchInlineSnapshot()` 사용 제한: ZPL 문자열이 길어 `toBe()`의 가독성이 떨어지는 경우에만 허용

---

## 케이스 이름 규칙

테스트 케이스 이름은 한국어로 작성한다.

| 종류           | 형식                       | 예시                                           |
| -------------- | -------------------------- | ---------------------------------------------- |
| 조건 있음      | `'{조건}이면 {기대 동작}'` | `'lineColor가 W이면 흰색 타원 생성'`           |
| 기본값         | `'기본값으로 {기대 동작}'` | `'기본값으로 ^FO0,0^GC{diameter},1,B^FS 생성'` |
| 조건 없는 변환 | `'{기대 동작}'`            | `'^FO, ^BQ, ^FD 순서로 ZPL 생성'`              |
| 에러           | `'{조건}이면 에러 throw'`  | `'width가 NaN이면 에러 throw'`                 |
| displayName    | `'{이름}(으)로 설정됨'`    | `'Text로 설정됨'`, `'Line으로 설정됨'`         |
| 대상 접두      | `'{대상}: {위 형식}'`      | `'Text: 문자열, 숫자 외 자식이면 에러 throw'`  |

> 대상 접두는 하나의 파일에서 여러 컴포넌트나 렌더러를 검증하는 경우에 사용한다.

### `it.each`

각 행은 `label` 속성을 가진 객체로 작성하고, 테스트 이름에서 `$label`로 참조한다.

```ts
it.each([
  { label: '1 미만(0)', height: 0 },
  { label: 'NaN', height: NaN },
])('height가 $label이면 에러 throw', ({ height }) => {
  // ...
});
```

---

## 새 테스트 작성 가이드

### 컴포넌트 테스트 추가

컴포넌트 구현 절차는 `apps/react-zpl/AGENTS.md`의 「컴포넌트 추가 절차」를 참조한다.

```ts
// core/Circle.test.tsx
import { describe, expect, it } from 'vitest';
import { renderCircle } from '@zpl-kit/zpl-core';

describe('Circle', () => {
  describe('renderCircle', () => {
    it('기본값으로 ^FO0,0^GC{diameter},1,B^FS 생성', () => {
      expect(renderCircle({ diameter: 50 })).toBe('^FO0,0^GC50,1,B^FS');
    });
  });

  describe('renderCircle - 검증', () => {
    it('diameter가 3 미만이면 에러 throw', () => {
      expect(() => renderCircle({ diameter: 2 })).toThrow(
        'renderCircle: diameter는 3~4095 사이여야 합니다. (diameter=2)'
      );
    });
  });
});
```

```ts
// react/Circle.test.tsx
import { describe, expect, it } from 'vitest';
import { Circle } from '@zpl-kit/react-zpl';

describe('Circle', () => {
  describe('displayName', () => {
    it('Circle로 설정됨', () => {
      expect(Circle.displayName).toBe('Circle');
    });
  });
});
```

노드 변환 검증은 「React 트리 변환 검증 위치」에 정의된 위치와 방식을 따른다.

### 기존 렌더러에 prop 추가

`core/`의 해당 테스트 파일에서 정상 동작 블록과 검증 블록에 각각 케이스를 추가한다. 여러 렌더러가 공유하는 prop은 해당 prop을 사용하는 모든 렌더러 테스트 파일에 동일한 이름으로 추가한다.

```ts
it('fieldReverse가 true이면 ^FO 다음에 ^FR 출력', () => {
  expect(renderCircle({ diameter: 50, fieldReverse: true })).toBe('^FO0,0^FR^GC50,1,B^FS');
});

it('fieldReverse가 boolean이 아니면 에러 throw', () => {
  expect(() => renderCircle({ diameter: 50, fieldReverse: 1 as unknown as boolean })).toThrow(
    'renderCircle: fieldReverse는 boolean이어야 합니다. (fieldReverse=1)'
  );
});
```

### 명령 테스트 추가

`.claude/skills/add-zpl-command/SKILL.md`의 「4. 테스트」를 참조한다.

### 주의사항

1. **테스트 파일을 개별 실행할 때는 먼저 빌드** — 루트 `AGENTS.md`의 「스크립트」 참조
2. **`ZplLabel.print` 결과에는 라벨 헤더가 포함됨** — 결과에 `^XA…`가 포함되므로 필드 검증에는 `toContain()` 또는 `react/ZplLabel.test.tsx`의 `printField` 사용
