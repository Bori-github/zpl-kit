## 환경

| 항목    | 값                                                                             |
| ------- | ------------------------------------------------------------------------------ |
| 러너    | Vitest (`tests/vitest.config.ts`)                                              |
| 환경    | `node`. jsdom, happy-dom 없음                                                  |
| globals | `true`. `describe`, `it`, `expect`는 import 없이 사용 가능. 명시적 import 권장 |

## 파일 위치와 이름

- 모든 테스트는 `tests/unit/`에 배치. 확장자는 JSX 유무와 관계없이 `.test.tsx`

| 대상            | 규칙                       | 예시                        |
| --------------- | -------------------------- | --------------------------- |
| 컴포넌트 테스트 | `{ComponentName}.test.tsx` | `Circle.test.tsx`           |
| 명령 테스트     | `{commandName}.test.tsx`   | `barcodeQR.test.tsx`        |
| 유틸 테스트     | `{utilName}.test.tsx`      | `escapedFieldData.test.tsx` |

## import 규칙

- ZPL 출력은 `@zpl-kit/zpl-core`의 렌더러(`renderCircle`, `renderText`)와 명령 함수(`barcodeQR`)로 검증
- `@zpl-kit/react-zpl`은 컴포넌트의 `displayName`과 `ZplLabel.print`의 React 트리 전체 변환을 검증
- `ZplLabel.print`에 전달할 엘리먼트는 `createElement`로 생성

## `ZplElementContext` 픽스처

라벨 기본값을 상속하는 렌더러(`renderText`, `renderFieldBlock`, `renderQrCode`)는 두 번째 인자로 `tests/unit/fixtures/context`의 `defaultLabelContext`를 전달한다.

```ts
import { defaultLabelContext } from './fixtures/context';
```

## 테스트 구조

각 컴포넌트 테스트는 아래 세 블록으로 구성한다. 기준 예시는 `tests/unit/Circle.test.tsx`.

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

- 정상 동작 블록은 경우별로 분리 가능. 예: `renderLine - 수평선`, `renderLine - 수직선`
- `ZplLabel`은 `renderLabel`, `print` 두 블록으로 구성. 기준 예시는 `tests/unit/ZplLabel.test.tsx`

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

- 잘못된 입력은 `throw`를 기대
- `toThrow()`에 에러 메시지의 핵심 문장을 한국어 문자열로 지정. 메시지에 문자열이 포함되는지 검사

```ts
expect(() => renderLine({ length: 0, direction: 'horizontal' })).toThrow(
  'length는 1 이상이어야 합니다'
);
```

### 금지 사항

- `toMatchSnapshot()` 사용 금지. 외부 스냅샷 파일을 생성하지 않고 `toBe()`로 인라인 검증
- `toMatchInlineSnapshot()`은 ZPL 문자열이 길어 `toBe()`의 가독성이 떨어질 때만 허용

## 케이스 이름 규칙

- 한국어로 작성
- 정상 케이스: `'{prop} {값} 시 {기대 동작}'` 또는 `'기본값으로 {기대 ZPL} 생성'`
- 에러 케이스: `'{조건} 시 에러 throw'`

## 실행

`tests/`에서 실행한다.

```bash
pnpm test           # 1회 실행
pnpm test:watch     # watch 모드
pnpm test:ui        # UI 모드
pnpm test:coverage  # 커버리지
```
