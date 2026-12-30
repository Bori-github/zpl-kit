# 라벨 설정과 주석

라벨 전체에 적용되는 속성과 인쇄되지 않는 주석 노드. ZPL `^PW`, `^LL`, `^FW`, `^LH`, `^CI`, `^CF`, `^FX`를 출력한다.

## Sub-features

- 라벨 속성: `width`, `height`, `labelOrientation`, `offsetX`, `offsetY`, `encoding`, `defaultFontName`, `defaultFontWidth`, `defaultFontHeight`
- `comment`: `^FX` 주석. 인쇄되지 않음

## How to get to it (user POV)

- react-zpl: `<ZplLabel>`의 props, `<Comment>`
- zpl-core: `renderLabel`의 `props`, `comment` 자식 노드

## Driving it with preview.mjs

`preview.mjs`는 라벨 속성을 받지 않으므로 ZPL을 직접 생성해 `{ zpl }` 형식으로 전달한다. `tests/core`에서 실행해야 `@zpl-kit/zpl-core`를 불러올 수 있다.

```sh
cd tests/core && node --input-type=module -e "
import { writeFileSync } from 'node:fs';
import { renderLabel } from '@zpl-kit/zpl-core';
const text = { type: 'text', props: { text: 'ROTATED', fieldOriginX: 100, fieldOriginY: 100 } };
const zpl = renderLabel({ type: 'label', props: { width: 599, height: 399, labelOrientation: 'R', offsetX: 20, offsetY: 20 }, children: [text] });
writeFileSync('<scratchpad>/label-cases.mjs', 'export default ' + JSON.stringify({ 'label-rotated': { zpl } }));
" && cd ../..
```

- 생성한 파일을 `../SKILL.md`의 실행 명령에 라벨 목록으로 전달
- 확인 항목: `labelOrientation: 'R'`이면 텍스트가 시계 방향으로 90도 회전. `offsetX`, `offsetY`만큼 전체 필드가 이동
- `comment`: PNG에 아무것도 인쇄되지 않고 `.zpl`에 `^FX`가 있으며 `run.log`에 `X-Warnings`가 없음

## Gotchas

- `width`, `height`를 599x399가 아닌 값으로 지정해도 Labelary 라벨 크기는 `preview.mjs`의 고정값. 라벨 크기 자체는 이 방법으로 확인할 수 없음
