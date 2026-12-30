# 바코드

1차원 바코드와 2차원 코드를 출력하는 노드. ZPL `^BQ`, `^BC`, `^BE`, `^BX`를 출력한다.

## Sub-features

- `qrCode`: `^BQ` QR 코드. `magnification`, `errorCorrectionLevel`, `maskValue`
- `code128`: `^BC` Code 128. `>`로 시작하는 서브셋 전환 코드
- `ean13`: `^BE` EAN-13. 숫자 12자리, 13번째 확인 숫자는 프린터가 계산
- `dataMatrix`: `^BX` Data Matrix. `moduleSize`

## How to get to it (user POV)

- react-zpl: `<QrCode>`, `<Code128>`, `<Ean13>`, `<DataMatrix>`
- zpl-core: `renderQrCode`, `renderCode128`, `renderEan13`, `renderDataMatrix`, 또는 `renderLabel`의 자식 노드

## Driving it with preview.mjs

- `../cases.mjs`의 `all-nodes` 라벨에 네 종류가 모두 있음
- 확인 항목: 바코드 아래 해석 줄(사람이 읽는 문자)이 입력한 값과 일치. `ean13`은 입력 12자리 뒤에 확인 숫자 1자리가 붙음
- 2차원 코드는 PNG로 내용을 판독할 수 없음. 위치와 크기만 확인하고, 내용은 `.zpl`의 `^FD` 값으로 확인

## Gotchas

- `ean13`은 첫 자리 숫자를 바코드 왼쪽 바깥에 인쇄. `fieldOriginX: 10`이면 첫 자리가 라벨 밖으로 잘려 보이지 않음. `40` 이상에서 확인
- `code128`은 `moduleWidth` 2에서 11자가 약 310도트 너비. 같은 줄에 다른 바코드를 두면 겹침
