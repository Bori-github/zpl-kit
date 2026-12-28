import { renderLabel } from '@zpl-kit/zpl-core';
import { describe, expect, it } from 'vitest';
import examples from '../config/examples.json';
import { parseZpl, parseZplLabels, type ParseZplResult } from './parse-zpl';

const SIZE = { width: 399, height: 199 };

function parsed(zpl: string, size = SIZE) {
  const result = parseZpl(zpl, size);
  if (!result.ok) throw new Error(JSON.stringify(result.problems));
  return result;
}

const problemsOf = (result: ParseZplResult) => (result.ok ? [] : result.problems);

const firstChild = (fields: string) => parsed(`^XA^CFJ,30,30${fields}^XZ`).label.children[0];

describe('parseZpl', () => {
  it.each(examples.map((example) => ({ label: example.label, example })))(
    '$label: 다시 렌더링한 ZPL을 해석하면 같은 노드 생성',
    ({ example }) => {
      const size = {
        width: example.widthMm * example.dpmm - 1,
        height: example.heightMm * example.dpmm - 1,
      };
      const first = parsed(example.zpl, size);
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

  it.each([
    { label: '^BC', fields: '^FO0,0^BCN,50^FDABC^FS' },
    { label: '^BE', fields: '^FO0,0^BEN,50^FD590123412345^FS' },
  ])('^CF가 없고 해석 줄을 인쇄하는 $label이 있으면 프린터 기본 글꼴 적용', ({ fields }) => {
    expect(parsed(`^XA${fields}^XZ`).label.props).toMatchObject({ defaultFontName: 'A' });
  });

  it('^CF가 없어도 해석 줄을 인쇄하지 않는 ^BC만 있으면 기본 글꼴 생략', () => {
    expect(parsed('^XA^FO0,0^BCN,50,N^FDABC^FS^XZ').label.props.defaultFontName).toBeUndefined();
  });

  it('^CI가 없고 ^FD에 ASCII 범위 밖 문자가 있으면 encoding ["0"] 지정', () => {
    expect(parsed('^XA^FO0,0^A0N,20,20^FD가^FS^XZ').label.props.encoding).toEqual(['0']);
  });

  it('^CI가 없고 ^FH로 복원한 데이터에 ASCII 범위 밖 문자가 있으면 encoding ["0"] 지정', () => {
    expect(parsed('^XA^FO0,0^A0N,20,20^FH^FD_EA_B0_80^FS^XZ').label.props.encoding).toEqual(['0']);
  });

  it('^CI28이면 encoding 생략', () => {
    expect(parsed('^XA^CI28^FO0,0^A0N,20,20^FD가^FS^XZ').label.props.encoding).toBeUndefined();
  });

  it('^FX를 앞뒤 공백을 제거한 comment 노드로 변환', () => {
    expect(firstChild('^FX 상단 ^FO0,0^GB10,10^FS')).toEqual({
      type: 'comment',
      props: { text: '상단' },
    });
  });

  it('^FX 바로 뒤에 ^FS가 오면 ^FO가 없어도 문제로 처리하지 않고 comment 노드로 변환', () => {
    expect(firstChild('^FX 상단^FS^FO0,0^GB10,10^FS')).toEqual({
      type: 'comment',
      props: { text: '상단' },
    });
  });

  it('^FX 내용이 비어 있으면 comment 노드를 만들지 않음', () => {
    expect(firstChild('^FX ^FO0,0^GB10,10^FS')?.type).toBe('box');
  });

  it('^FX 뒤에 ^PW가 있으면 문제로 처리하지 않고 라벨 속성으로 변환', () => {
    expect(parsed('^XA^FX 설정^PW300^XZ').label.props.width).toBe(300);
  });

  it('^CI가 없고 ASCII 범위 밖 문자가 ^FX에만 있으면 encoding 생략', () => {
    expect(parsed('^XA^FX 한글^XZ').label.props.encoding).toBeUndefined();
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

  it.each([
    { label: '\\\\', data: 'C:\\\\dir\\&', text: 'C:\\dir' },
    { label: '\\\\ 뒤의 &', data: 'a\\\\&b\\&', text: 'a\\&b' },
  ])('^FB 데이터에 $label이 있으면 역슬래시 하나로 복원', ({ data, text }) => {
    expect(firstChild(`^FO0,0^FB200,2^FD${data}^FS`)).toMatchObject({ props: { text } });
  });

  it('^BQ 데이터에 ^FH로 넣은 줄바꿈이 있으면 그대로 유지', () => {
    expect(firstChild('^FO0,0^BQN,2,6^FH^FDQA,a_0Ab^FS')).toMatchObject({
      props: { text: 'a\nb' },
    });
  });

  it('^FH의 16진수를 UTF-8 글자로 복원', () => {
    expect(firstChild('^FO0,0^FH^FD_5E_EA_B0_80^FS')).toMatchObject({ props: { text: '^가' } });
  });

  it('^FH 데이터에 BMP 밖 문자가 있으면 그대로 유지', () => {
    expect(firstChild('^FO0,0^FH^FD😀_5E^FS')).toMatchObject({ props: { text: '😀^' } });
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
  ])('$label을 노드로 변환하고 기본값은 생략', ({ fields, node }) => {
    expect(firstChild(fields)).toEqual({
      type: node.type,
      props: { fieldOriginX: 0, fieldOriginY: 0, ...node.props },
    });
  });

  it('^BC 높이가 없으면 ^BY 높이 사용', () => {
    expect(firstChild('^BY2,3,120^FO0,0^BCN^FDABC^FS')).toMatchObject({ props: { height: 120 } });
  });

  it('index를 지정하면 해당 라벨만 해석', () => {
    expect(parseZpl('^XA^FO0,0^FDA^FS^XZ\n^XA^FO0,0^FDB^FS^XZ', SIZE, 1)).toMatchObject({
      ok: true,
      label: { children: [{ type: 'text', props: { text: 'B' } }] },
    });
  });
});

describe('parseZpl - 검증', () => {
  it.each([
    {
      label: '지원하지 않는 명령',
      zpl: '^XA\n^FO0,0^B3N,N,80^FD123^FS\n^XZ',
      problems: [{ line: 2, command: '^B3', message: '아직 지원하지 않는 명령입니다.' }],
    },
    {
      label: '^XA 앞의 명령',
      zpl: '^PW100\n^XA^XZ',
      problems: [{ line: 1, command: '^PW', message: '^XA 앞에는 명령을 둘 수 없습니다.' }],
    },
    {
      label: '첫 필드 뒤의 라벨 설정',
      zpl: '^XA\n^FO0,0^FDA^FS\n^CFA,10,10\n^XZ',
      problems: [
        {
          line: 3,
          command: '^CF',
          message: '첫 필드 뒤에서 바꾸는 라벨 설정은 지원하지 않습니다.',
        },
      ],
    },
    {
      label: '^CF 매개변수 누락',
      zpl: '^XA\n^CFA,20\n^XZ',
      problems: [
        { line: 2, command: '^CF', message: '^CF는 글꼴, 높이, 너비를 모두 지정해야 합니다.' },
      ],
    },
    {
      label: '^A 매개변수 누락',
      zpl: '^XA\n^FO0,0^A0N,20^FDA^FS\n^XZ',
      problems: [{ line: 2, command: '^A', message: '^A는 높이와 너비를 모두 지정해야 합니다.' }],
    },
    {
      label: '^FH로 변환한 바이트열이 UTF-8이 아닌 경우',
      zpl: '^XA\n^FO0,0^FH^FD_FF^FS\n^XZ',
      problems: [{ line: 2, command: '^FD', message: '^FH로 변환한 바이트열이 UTF-8이 아닙니다.' }],
    },
    {
      label: '바코드 필드의 ^A',
      zpl: '^XA\n^FO0,0\n^A0N,50,50^BCN,50^FDABC^FS\n^XZ',
      problems: [{ line: 3, command: '^A', message: '^A는 텍스트 필드에서만 지원합니다.' }],
    },
    {
      label: '그래픽 필드의 ^FB',
      zpl: '^XA\n^FO0,0^FB100,2^GB10,10^FS\n^XZ',
      problems: [{ line: 2, command: '^FB', message: '^FB는 텍스트 필드에서만 지원합니다.' }],
    },
    {
      label: '빈 입력',
      zpl: '',
      problems: [{ line: 1, command: '^XA', message: '^XA로 시작해야 합니다.' }],
    },
    {
      label: '^XZ 뒤의 명령',
      zpl: '^XA^XZ\n^FO0,0^GB10,10^FS',
      problems: [{ line: 2, command: '^FO', message: '^XZ 뒤에는 명령을 둘 수 없습니다.' }],
    },
    {
      label: '^FS, ^XZ 없이 끝나는 입력',
      zpl: '^XA^FO0,0^GB10,10^FS\n^FO5,5^GB10,10',
      problems: [
        { line: 2, command: '^FO', message: '^FS로 닫지 않은 필드가 있습니다.' },
        { line: 2, command: '^XZ', message: '^XZ로 끝나야 합니다.' },
      ],
    },
    {
      label: '^FO 없는 필드 명령',
      zpl: '^XA\n^FDABC^FS\n^XZ',
      problems: [
        { line: 2, command: '^FD', message: '^FO 뒤에서만 사용할 수 있습니다.' },
        { line: 2, command: '^FS', message: '^FO 없이 필드를 닫았습니다.' },
      ],
    },
    {
      label: '^FO 없는 ^FS',
      zpl: '^XA\n^FS\n^XZ',
      problems: [{ line: 2, command: '^FS', message: '^FO 없이 필드를 닫았습니다.' }],
    },
    {
      label: '^FS로 닫지 않은 필드',
      zpl: '^XA\n^FO0,0^FDA\n^XZ',
      problems: [{ line: 3, command: '^XZ', message: '^FS로 닫지 않은 필드가 있습니다.' }],
    },
    {
      label: '^FO의 세 번째 매개변수',
      zpl: '^XA\n^FO0,0,1^FDA^FS\n^XZ',
      problems: [
        { line: 2, command: '^FO', message: '세 번째 매개변수(정렬)는 지원하지 않습니다.' },
      ],
    },
    {
      label: '^FD 없는 텍스트 필드',
      zpl: '^XA\n^FO0,0^A0N,20,20^FS\n^XZ',
      problems: [{ line: 2, command: '^FD', message: '^FD 데이터가 없습니다.' }],
    },
    {
      label: '빈 ^FD',
      zpl: '^XA\n^FO0,0^FD^FS\n^XZ',
      problems: [{ line: 2, command: '^FD', message: '^FD 데이터가 없습니다.' }],
    },
    {
      label: '그래픽 필드의 ^FD',
      zpl: '^XA\n^FO0,0^GB10,10^FDA^FS\n^XZ',
      problems: [{ line: 2, command: '^GB', message: '그래픽 필드에는 ^FD를 둘 수 없습니다.' }],
    },
    {
      label: '한 필드의 그래픽 두 개',
      zpl: '^XA\n^FO0,0^GB10,10^GC20^FS\n^XZ',
      problems: [
        {
          line: 2,
          command: '^GC',
          message: '한 필드에 그래픽이나 바코드를 둘 이상 둘 수 없습니다.',
        },
      ],
    },
    {
      label: '^GB 너비, 높이 누락',
      zpl: '^XA\n^FO0,0^GB,,3^FS\n^XZ',
      problems: [{ line: 2, command: '^GB', message: '너비와 높이를 지정해야 합니다.' }],
    },
    {
      label: '^BX 모듈 크기 누락',
      zpl: '^XA\n^FO0,0^BXN,,200^FDA^FS\n^XZ',
      problems: [{ line: 2, command: '^BX', message: '모듈 크기를 지정해야 합니다.' }],
    },
    {
      label: '^BX quality 200 외의 값',
      zpl: '^XA\n^FO0,0^BXN,4,140^FDA^FS\n^XZ',
      problems: [
        { line: 2, command: '^BX', message: 'quality 200 외의 설정은 지원하지 않습니다.' },
      ],
    },
    {
      label: '^BX 이스케이프 문자를 지정하지 않은 데이터의 _',
      zpl: '^XA\n^FO0,0^BXN,4,200^FDA_B^FS\n^XZ',
      problems: [
        {
          line: 2,
          command: '^BX',
          message: '_가 있는 데이터는 이스케이프 문자를 _로 지정해야 합니다.',
        },
      ],
    },
    {
      label: '^BX __ 외의 이스케이프 시퀀스',
      zpl: '^XA\n^FO0,0^BXN,4,200,,,,_^FDA_1B^FS\n^XZ',
      problems: [
        { line: 2, command: '^BX', message: '__ 외의 이스케이프 시퀀스는 지원하지 않습니다.' },
      ],
    },
    {
      label: '^BQ 회전',
      zpl: '^XA\n^FO0,0^BQR,2,6^FDQA,A^FS\n^XZ',
      problems: [{ line: 2, command: '^BQ', message: 'QR 코드는 회전을 지원하지 않습니다.' }],
    },
    {
      label: '^BQ 데이터 형식 오류',
      zpl: '^XA\n^FO0,0^BQN,2,6^FDhello^FS\n^XZ',
      problems: [
        {
          line: 2,
          command: '^BQ',
          message: '데이터는 오류 정정 수준과 A(자동 입력)로 시작해야 합니다. (예: QA,텍스트)',
        },
      ],
    },
    {
      label: '^BQ 확대 배율 누락',
      zpl: '^XA\n^FO0,0^BQN,2^FDQA,A^FS\n^XZ',
      problems: [{ line: 2, command: '^BQ', message: '확대 배율을 지정해야 합니다.' }],
    },
    {
      label: 'zpl-core 범위 검사 오류',
      zpl: '^XA\n^FO0,0^BEN,60^FD123^FS\n^XZ',
      problems: [
        {
          line: 2,
          command: '^BE',
          message: 'renderEan13: text는 숫자 12자리여야 합니다. (text=123)',
        },
      ],
    },
  ])('$label이면 줄 번호, 명령과 함께 문제 반환', ({ zpl, problems }) => {
    expect(problemsOf(parseZpl(zpl, SIZE))).toEqual(problems);
  });

  it('index를 지정하면 다른 라벨의 문제는 제외하고 원본 줄 번호로 문제 반환', () => {
    expect(problemsOf(parseZpl('^XA^B3^XZ\n^XA\n^B3\n^XZ', SIZE, 1))).toEqual([
      { line: 3, command: '^B3', message: '아직 지원하지 않는 명령입니다.' },
    ]);
  });

  it('^XZ 없이 ^XA가 나오면 새 라벨로 세지 않고 문제 반환', () => {
    const zpl = '^XA^FO0,0^FDA^FS\n^XA^FO0,0^FDB^FS^XZ';
    expect(problemsOf(parseZpl(zpl, SIZE))).toEqual([
      { line: 2, command: '^XA', message: '^XZ로 라벨을 닫기 전에 ^XA를 둘 수 없습니다.' },
    ]);
    expect(problemsOf(parseZpl(zpl, SIZE, 1))).toEqual([
      { line: 1, command: '^XA', message: '2번째 라벨이 없습니다.' },
    ]);
  });

  it('라벨 사이에 명령이 있으면 index와 관계없이 문제 반환', () => {
    expect(problemsOf(parseZpl('^XA^XZ\n^FO0,0^GB10,10^FS\n^XA^XZ', SIZE, 1))).toEqual([
      { line: 2, command: '^FO', message: '^XZ 뒤에는 명령을 둘 수 없습니다.' },
    ]);
  });

  it('index가 라벨 수 이상이면 라벨 없음 문제 반환', () => {
    expect(problemsOf(parseZpl('^XA^XZ\n^XA^XZ', SIZE, 2))).toEqual([
      { line: 1, command: '^XA', message: '3번째 라벨이 없습니다.' },
    ]);
  });
});

describe('parseZplLabels', () => {
  it('라벨이 여러 개이면 모든 라벨의 문제를 줄 순서로 반환', () => {
    expect(parseZplLabels('^XA^B3^XZ\n^XA\n^B3\n^XZ', SIZE).problems).toEqual([
      { line: 1, command: '^B3', message: '아직 지원하지 않는 명령입니다.' },
      { line: 3, command: '^B3', message: '아직 지원하지 않는 명령입니다.' },
    ]);
  });

  it('한 줄의 여러 라벨에 같은 문제가 있으면 라벨별로 반환', () => {
    expect(parseZplLabels('^XA^B3^XZ^XA^B3^XZ', SIZE).problems).toHaveLength(2);
  });

  it('라벨 밖에 명령어가 있으면 문제를 한 번만 반환하고 전체 라벨 실패 처리', () => {
    const { labels, problems } = parseZplLabels('^PW100\n^XA^XZ\n^XA^XZ', SIZE);
    expect(problems).toEqual([
      { line: 1, command: '^PW', message: '^XA 앞에는 명령을 둘 수 없습니다.' },
    ]);
    expect(labels.every((label) => !label.ok)).toBe(true);
  });
});
