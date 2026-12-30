# 도형

선, 사각형, 대각선, 원, 타원을 그리는 노드. ZPL `^GB`, `^GD`, `^GC`, `^GE`를 출력한다.

## Sub-features

- `box`: `^GB` 사각형. `radius`로 모서리 둥글기
- `line`: `^GB`로 그리는 수평선, 수직선
- `diagonalLine`: `^GD` 대각선
- `circle`: `^GC` 원
- `ellipse`: `^GE` 타원

## How to get to it (user POV)

- react-zpl: `<Box>`, `<Line>`, `<DiagonalLine>`, `<Circle>`, `<Ellipse>`
- zpl-core: `renderBox`, `renderLine`, `renderDiagonalLine`, `renderCircle`, `renderEllipse`, 또는 `renderLabel`의 자식 노드

## Driving it with preview.mjs

- `../cases.mjs`의 `all-nodes` 라벨에 다섯 종류가 모두 있음
- 확인 항목: 각 도형이 지정한 위치(`fieldOriginX`, `fieldOriginY`)와 크기로 그려짐. 선 두께가 `thickness`와 일치
- `lineColor: 'W'`, `fieldReverse: true`를 확인할 때는 검은 `box` 위에 겹쳐 배치. 흰 배경에서는 결과가 보이지 않음

## Gotchas

없음
