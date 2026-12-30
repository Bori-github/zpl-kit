# verify-zpl 기능별 확인 문서

노드 종류별로 ZPL 출력을 확인하는 방법. 실행 준비, 사전 점검, 실행 명령, 통과 기준은 `../SKILL.md`를 따른다.

## 실행 규칙

- 라벨 목록은 `../cases.mjs`의 노드 형식(`{ type, props }`)을 따름
- 변경한 기능만 확인할 때도 다른 노드와 겹치지 않는 위치에 배치. 겹치면 PNG로 판단할 수 없음
- 라벨 목록의 키가 출력 파일 이름이 되므로 키에 기능 이름 포함

## 기능 목록

| 파일                | 노드 종류                                          |
| ------------------- | -------------------------------------------------- |
| `graphics.md`       | `box`, `line`, `diagonalLine`, `circle`, `ellipse` |
| `text.md`           | `text`, `fieldBlock`                               |
| `barcodes.md`       | `qrCode`, `code128`, `ean13`, `dataMatrix`         |
| `label-settings.md` | 라벨 속성(`renderLabel` props), `comment`          |
