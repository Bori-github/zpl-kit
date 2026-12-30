// tests/core/preview.mjs 입력. 키는 출력 파일 이름, children은 599x399 도트 라벨의 자식 노드
export default {
  'all-nodes': {
    children: [
      { type: 'text', props: { text: 'Text 기본 글꼴', fieldOriginX: 10, fieldOriginY: 10 } },
      {
        type: 'fieldBlock',
        props: {
          text: 'FieldBlock 첫째 줄\n둘째 줄',
          fieldOriginX: 10,
          fieldOriginY: 50,
          blockWidth: 280,
          maxLine: 2,
        },
      },
      {
        type: 'line',
        props: {
          direction: 'horizontal',
          length: 280,
          thickness: 3,
          fieldOriginX: 10,
          fieldOriginY: 130,
        },
      },
      {
        type: 'box',
        props: { width: 120, height: 60, thickness: 2, fieldOriginX: 10, fieldOriginY: 150 },
      },
      {
        type: 'diagonalLine',
        props: { width: 60, height: 60, thickness: 2, fieldOriginX: 150, fieldOriginY: 150 },
      },
      {
        type: 'circle',
        props: { diameter: 60, thickness: 2, fieldOriginX: 230, fieldOriginY: 150 },
      },
      {
        type: 'ellipse',
        props: { width: 100, height: 50, thickness: 2, fieldOriginX: 310, fieldOriginY: 155 },
      },
      {
        type: 'qrCode',
        props: { text: 'https://example.com', fieldOriginX: 440, fieldOriginY: 10 },
      },
      {
        type: 'code128',
        props: { text: 'ZPL-KIT-128', height: 50, fieldOriginX: 10, fieldOriginY: 230 },
      },
      {
        type: 'ean13',
        props: { text: '123456789012', height: 40, fieldOriginX: 40, fieldOriginY: 320 },
      },
      {
        type: 'dataMatrix',
        props: { text: 'DM', moduleSize: 5, fieldOriginX: 440, fieldOriginY: 250 },
      },
      { type: 'comment', props: { text: 'verify-zpl' } },
    ],
  },
};
