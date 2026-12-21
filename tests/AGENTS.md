# 테스트 가이드 (tests)

## 개요

`tests/`는 `@zpl-kit/zpl-core`와 `@zpl-kit/react-zpl`의 테스트를 관리하는 패키지다. 모든 테스트는 Vitest `node` 환경에서 실행한다.

| 구분      | 검증 대상                                                       | 검증 방법                                          |
| --------- | --------------------------------------------------------------- | -------------------------------------------------- |
| zpl-core  | 렌더러(`renderCircle`, `renderText`), 명령 함수(`barcodeQR`)    | 반환된 ZPL 문자열 비교                             |
| react-zpl | 컴포넌트 `displayName`, `ZplLabel.print`, `ZplLabel.printAsync` | `createElement`로 만든 React 트리의 변환 결과 비교 |

## 실행 방법

```bash
# 루트에서 실행
pnpm test

# 파일 하나만 실행
pnpm --filter @zpl-kit/tests exec vitest run unit/Box.test.tsx
```

---

## 디렉토리 구조

```
tests/
├── unit/
│   ├── fixtures/
│   │   └── context.ts           # defaultLabelContext (라벨 기본값 픽스처)
│   ├── {ComponentName}.test.tsx # 컴포넌트 테스트 (Circle, Text, ZplLabel 등)
│   ├── {commandName}.test.tsx   # 명령 테스트 (barcodeQR)
│   └── {utilName}.test.tsx      # 유틸 테스트 (escapedFieldData)
├── vitest.config.ts
├── preview.mjs                  # Labelary 미리보기. `pnpm --filter @zpl-kit/tests preview`
└── coverage/                    # `pnpm test:coverage` 산출물. gitignore 대상
```

- 확장자는 JSX 유무와 관계없이 `.test.tsx`
- `describe`, `it`, `expect`는 `vitest`에서 import

---

## 환경

### 왜 node 환경인가

- ZPL 출력은 문자열이므로 DOM이 필요 없다
- react-zpl은 ReactDOM 없이 React 트리를 전개한다
- jsdom, happy-dom을 설치하지 않는다

> setup 파일과 공용 헬퍼는 없다. 공용 픽스처는 `fixtures/context` 하나다.

### 픽스처: `defaultLabelContext`

라벨 기본값을 상속하는 렌더러(`renderText`, `renderFieldBlock`)는 두 번째 인자로 `defaultLabelContext`를 전달한다.

```ts
import { defaultLabelContext } from './fixtures/context';

renderText({ text: 'A' }, defaultLabelContext);
```

---

## 테스트 구조

각 컴포넌트 테스트는 아래 블록으로 구성한다.

```ts
describe('Circle', () => {
  describe('renderCircle', () => {
    // 정상 동작: 기본값, 각 prop 조합
  });

  describe('renderCircle - 검증', () => {
    // 잘못된 입력 → throw 검증
  });

  describe('print', () => {
    // 선택. 컴포넌트 고유 prop 전달이 있을 때만
  });

  describe('displayName', () => {
    // react-zpl 컴포넌트의 displayName 고정값 확인
  });
});
```

- 명령, 유틸 테스트는 `describe` 하나로 구성
- 정상 동작 블록은 경우별로 분리 가능. 예: `renderLine - 수평선`, `renderLine - 수직선`
- `ZplLabel`은 `renderLabel`, `print`, `printAsync` 세 블록으로 구성

### React 트리 변환 검증 위치

| 검증 내용               | 위치                                                                              |
| ----------------------- | --------------------------------------------------------------------------------- |
| 단순 노드 변환          | `ZplLabel.test.tsx`의 `it.each` 표(`'$label: 해당 노드 타입으로 변환'`)에 행 추가 |
| 컴포넌트 고유 prop 전달 | 컴포넌트 파일의 `print` 블록                                                      |

### 파일별 역할

| 파일                        | 역할                                                                          |
| --------------------------- | ----------------------------------------------------------------------------- |
| `ZplLabel.test.tsx`         | 라벨 명령, 트리 변환 공통 규칙(자식 결합, 사용자 컴포넌트, `Symbol.for` 표시) |
| `escapedFieldData.test.tsx` | 여러 렌더러에 걸친 동작을 동작 이름 파일 하나에 모은 예                       |

---

## 단언 규칙

### 전체 문자열 비교

기본 방식이다. ZPL 출력은 결정적(deterministic)이므로 `toBe()`로 전체 문자열을 검증한다.

```ts
expect(renderLine({ length: 100, direction: 'horizontal' })).toBe('^FO0,0^GB100,1,1,B,0^FS');
```

### 부분 문자열 검증

출력이 길거나 일부만 확인할 때만 `toContain()`을 사용한다.

```ts
expect(renderCircle({ diameter: 60, lineColor: 'W' })).toContain('^GC60,1,W^FS');
```

### 에러 검증

잘못된 입력은 `throw`를 기대한다. `toThrow()`에 에러 메시지의 핵심 문장을 한국어 문자열로 지정하며, 메시지에 문자열이 포함되는지 검사한다.

```ts
expect(() => renderLine({ length: 0, direction: 'horizontal' })).toThrow(
  'length는 1 이상이어야 합니다'
);
```

### 금지 사항

- `toMatchSnapshot()` 사용 금지. 외부 스냅샷 파일을 생성하지 않고 `toBe()`로 인라인 검증
- `toMatchInlineSnapshot()`은 ZPL 문자열이 길어 `toBe()`의 가독성이 떨어질 때만 허용

---

## 케이스 이름 규칙

케이스 이름은 한국어로 작성한다.

| 종류           | 형식                       | 예시                                           |
| -------------- | -------------------------- | ---------------------------------------------- |
| 조건 있음      | `'{조건}이면 {기대 동작}'` | `'lineColor가 W이면 흰색 타원 생성'`           |
| 기본값         | `'기본값으로 {기대 동작}'` | `'기본값으로 ^FO0,0^GC{diameter},1,B^FS 생성'` |
| 조건 없는 변환 | `'{기대 동작}'`            | `'^FO, ^BQ, ^FD 순서로 ZPL 생성'`              |
| 에러           | `'{조건}이면 에러 throw'`  | `'width가 NaN이면 에러 throw'`                 |
| displayName    | `'{이름}(으)로 설정됨'`    | `'Text로 설정됨'`, `'Line으로 설정됨'`         |
| 대상 접두      | `'{대상}: {위 형식}'`      | `'Text: 문자열, 숫자 외 자식이면 에러 throw'`  |

> 대상 접두는 한 파일에서 여러 컴포넌트, 렌더러를 다룰 때 사용한다.

### `it.each`

각 행을 `label` 속성이 있는 객체로 작성하고, 케이스 이름에서 `$label`로 참조한다.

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

컴포넌트 구현은 `apps/react-zpl/AGENTS.md` 「컴포넌트 추가 절차」를 참조한다.

```ts
// unit/Circle.test.tsx
import { describe, expect, it } from 'vitest';
import { renderCircle } from '@zpl-kit/zpl-core';
import { Circle } from '@zpl-kit/react-zpl';

describe('Circle', () => {
  describe('renderCircle', () => {
    it('기본값으로 ^FO0,0^GC{diameter},1,B^FS 생성', () => {
      expect(renderCircle({ diameter: 50 })).toBe('^FO0,0^GC50,1,B^FS');
    });
  });

  describe('renderCircle - 검증', () => {
    it('diameter가 NaN이면 에러 throw', () => {
      expect(() => renderCircle({ diameter: NaN })).toThrow(
        'renderCircle: diameter는 3~4095 사이여야 합니다. (diameter=NaN)'
      );
    });
  });

  describe('displayName', () => {
    it('Circle로 설정됨', () => {
      expect(Circle.displayName).toBe('Circle');
    });
  });
});
```

노드 변환 검증은 「React 트리 변환 검증 위치」를 따른다.

### 기존 렌더러에 prop 추가

정상 블록과 검증 블록에 각각 케이스를 추가한다. 여러 렌더러가 공유하는 prop은 사용하는 모든 파일에 같은 이름으로 추가한다.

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

`.claude/skills/add-zpl-command/SKILL.md` 「4. 테스트」를 참조한다.

### 주의사항

1. **`src` 수정 후에는 빌드 먼저** — 루트 `AGENTS.md` 「스크립트」 참조
2. **`ZplLabel.print` 결과에는 라벨 헤더 포함** — 결과에 `^XA…`가 포함되므로 필드 검증은 `toContain()` 또는 `^FO…^FS` 추출로 비교한다
