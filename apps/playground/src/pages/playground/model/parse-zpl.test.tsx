import { renderLabel } from '@zpl-kit/zpl-core';
import { describe, expect, it } from 'vitest';
import examples from '../config/examples.json';
import { parseZpl } from './parse-zpl';

const SIZE = { width: 399, height: 199 };

function parsed(zpl: string) {
  const result = parseZpl(zpl, SIZE);
  if (!result.ok) throw new Error(JSON.stringify(result.problems));
  return result;
}

const firstChild = (fields: string) => parsed(`^XA^CFJ,30,30${fields}^XZ`).label.children[0];

describe('parseZpl', () => {
  it.each(examples.map((example) => ({ label: example.label, example })))(
    '$label: 다시 렌더링한 ZPL을 해석하면 같은 노드 생성',
    ({ example }) => {
      const size = {
        width: example.widthMm * example.dpmm - 1,
        height: example.heightMm * example.dpmm - 1,
      };
      const first = parseZpl(example.zpl, size);
      if (!first.ok) throw new Error(JSON.stringify(first.problems));
      const second = parseZpl(renderLabel(first.label), size);
      expect(second.ok && second.label).toEqual(first.label);
    }
  );

  it('^PW, ^LL, ^LH, ^FW, ^CF를 라벨 속성으로 변환', () => {
    expect(parsed('^XA^PW600^LL400^LH10,20^FWR^CFA,20,10^XZ').label.props).toEqual({
      width: 600,
      height: 400,
      offsetX: 10,
      offsetY: 20,
      labelOrientation: 'R',
      defaultFontName: 'A',
      defaultFontHeight: 20,
      defaultFontWidth: 10,
    });
  });

  it('^PW, ^LL이 없으면 전달한 크기 사용', () => {
    expect(parsed('^XA^XZ').label.props).toEqual(SIZE);
  });

  it('^FW, ^LH, ^CF가 zpl-core 기본값과 같으면 생략', () => {
    expect(parsed('^XA^FWN^LH0,0^CFJ,30,30^XZ').label.props).toEqual(SIZE);
  });

  it('^CF가 없고 글꼴을 지정하지 않은 텍스트가 있으면 프린터 기본 글꼴 A, 9, 5 적용', () => {
    expect(parsed('^XA^FO0,0^FDA^FS^XZ').label.props).toMatchObject({
      defaultFontName: 'A',
      defaultFontHeight: 9,
      defaultFontWidth: 5,
    });
  });

  it('^CI가 없고 ^FD에 ASCII 범위 밖 문자가 있으면 encoding ["0"] 지정', () => {
    expect(parsed('^XA^FO0,0^A0N,20,20^FD가^FS^XZ').label.props.encoding).toEqual(['0']);
  });

  it('^CI28이면 encoding 생략', () => {
    expect(parsed('^XA^CI28^FO0,0^A0N,20,20^FD가^FS^XZ').label.props.encoding).toBeUndefined();
  });

  it('^FX를 다음 자식 노드 위치와 함께 주석으로 반환', () => {
    expect(parsed('^XA^FX 상단^FO0,0^GB10,10^FS^XZ').comments).toEqual([
      { index: 0, text: '상단' },
    ]);
  });

  it('^A가 없으면 기본 글꼴 텍스트로 변환', () => {
    expect(firstChild('^FO10,20^FDABC^FS')).toEqual({
      type: 'text',
      props: { fieldOriginX: 10, fieldOriginY: 20, text: 'ABC' },
    });
  });

  it('^A, ^FR을 글꼴과 반전 인쇄 속성으로 변환', () => {
    expect(firstChild('^FO0,0^FR^A0R,40,20^FDABC^FS')).toEqual({
      type: 'text',
      props: {
        fieldOriginX: 0,
        fieldOriginY: 0,
        fieldReverse: true,
        fontInherit: false,
        fontName: '0',
        fontHeight: 40,
        fontWidth: 20,
        fieldOrientation: 'R',
        text: 'ABC',
      },
    });
  });

  it('^FB의 \\&를 줄바꿈으로, 마지막 \\&는 제거', () => {
    expect(firstChild('^FO0,0^FB200,2,0,C^FDA\\&B\\&^FS')).toEqual({
      type: 'fieldBlock',
      props: {
        fieldOriginX: 0,
        fieldOriginY: 0,
        text: 'A\nB',
        blockWidth: 200,
        maxLine: 2,
        align: 'C',
      },
    });
  });

  it('^FH의 16진수를 UTF-8 글자로 복원', () => {
    expect(firstChild('^FO0,0^FH^FD_5E_EA_B0_80^FS')).toMatchObject({ props: { text: '^가' } });
  });

  it.each([
    {
      label: '^GB',
      fields: '^FO0,0^GB100,50,3,W,2^FS',
      node: {
        type: 'box',
        props: { width: 100, height: 50, thickness: 3, lineColor: 'W', radius: 2 },
      },
    },
    {
      label: '^GC',
      fields: '^FO0,0^GC60,2^FS',
      node: { type: 'circle', props: { diameter: 60, thickness: 2 } },
    },
    {
      label: '^GE',
      fields: '^FO0,0^GE80,40^FS',
      node: { type: 'ellipse', props: { width: 80, height: 40 } },
    },
    {
      label: '^GD',
      fields: '^FO0,0^GD30,30,1,B,L^FS',
      node: { type: 'diagonalLine', props: { width: 30, height: 30, orientation: 'L' } },
    },
  ])('$label을 그래픽 노드로 변환하고 기본값은 생략', ({ fields, node }) => {
    expect(firstChild(fields)).toEqual({
      type: node.type,
      props: { fieldOriginX: 0, fieldOriginY: 0, ...node.props },
    });
  });

  it.each([
    {
      label: '^BC',
      fields: '^BY3^FO0,0^BCN,80,N^FDABC^FS',
      node: {
        type: 'code128',
        props: {
          text: 'ABC',
          height: 80,
          moduleWidth: 3,
          fieldOrientation: 'N',
          interpretationLine: false,
        },
      },
    },
    {
      label: '^BE',
      fields: '^FO0,0^BEN,60^FD590123412345^FS',
      node: { type: 'ean13', props: { text: '590123412345', height: 60, fieldOrientation: 'N' } },
    },
    {
      label: '^BX',
      fields: '^FO0,0^BXN,4,200,,,,_^FDA__B^FS',
      node: { type: 'dataMatrix', props: { text: 'A_B', moduleSize: 4, fieldOrientation: 'N' } },
    },
    {
      label: '^BQ',
      fields: '^FO0,0^BQN,2,6^FDMA,https://example.com^FS',
      node: {
        type: 'qrCode',
        props: { text: 'https://example.com', magnification: 6, errorCorrectionLevel: 'M' },
      },
    },
  ])('$label을 바코드 노드로 변환하고 기본값은 생략', ({ fields, node }) => {
    expect(firstChild(fields)).toEqual({
      type: node.type,
      props: { fieldOriginX: 0, fieldOriginY: 0, ...node.props },
    });
  });

  it('^BC 높이가 없으면 ^BY 높이 사용', () => {
    expect(firstChild('^BY2,3,120^FO0,0^BCN^FDABC^FS')).toMatchObject({ props: { height: 120 } });
  });
});
