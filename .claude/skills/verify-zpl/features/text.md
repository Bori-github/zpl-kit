# 텍스트

한 줄 텍스트와 여러 줄 텍스트 블록을 출력하는 노드. ZPL `^A`, `^FB`, `^FD`를 출력한다.

## Sub-features

- `text`: 한 줄 텍스트. 라벨 기본 글꼴을 상속하거나 `fontName`, `fontWidth`, `fontHeight`로 직접 지정
- `fieldBlock`: `^FB` 블록. `blockWidth`를 넘으면 줄바꿈, `maxLine`, `lineSpacing`, `align`, `indent`

## How to get to it (user POV)

- react-zpl: `<Text>`, `<FieldBlock>`
- zpl-core: `renderText`, `renderFieldBlock`, 또는 `renderLabel`의 자식 노드

## Driving it with preview.mjs

- `../cases.mjs`의 `all-nodes` 라벨에 `text` 하나, 두 줄짜리 `fieldBlock` 하나가 있음
- 확인 항목: 한글이 깨지지 않고 출력됨. `fieldBlock`의 `\n`이 줄바꿈으로 출력되고 `maxLine`을 넘는 줄이 없음
- 정렬을 확인할 때는 `align`만 다른 `fieldBlock`을 세로로 나란히 배치

## Gotchas

- 라벨 기본 글꼴은 `J`이며 Labelary에서 한글이 출력됨
- `fieldBlock`의 마지막 줄 뒤에도 `\&`가 붙음. 없으면 마지막 줄 정렬이 어긋남(`renderFieldBlock` 문서 주석)
