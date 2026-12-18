import type { ChildLabelNode } from '@zpl-kit/zpl-core';

export interface Command {
  code: string;
  raw: string;
  args: string[];
  line: number;
}

export interface Field {
  line: number;
  x: number;
  y: number;
  reverse: boolean;
  hexIndicator?: string;
  font?: Command;
  block?: Command;
  kind?: Command;
  data?: string;
}

export const toInt = (value: string | undefined) =>
  value === undefined || value === '' ? undefined : Number(value);

// 기본값과 같은 값은 undefined로 반환해 생성 코드에서 생략
export const unless = <T>(value: T | undefined, defaultValue: T) =>
  value === defaultValue ? undefined : value;

const yesNo = (value: string | undefined, defaultValue: boolean) =>
  value ? unless(value === 'Y', defaultValue) : undefined;

// ^FH: 표시자 + 16진수 2자리를 1바이트로 변환한 뒤 UTF-8 디코딩. UTF-8이 아닌 바이트열은 undefined
function decodeHex(data: string, indicator: string): string | undefined {
  const encoder = new TextEncoder();
  const bytes: number[] = [];
  const chars = [...data];
  for (let i = 0; i < chars.length; i++) {
    const hex = chars[i + 1] + chars[i + 2];
    if (chars[i] === indicator && /^[0-9A-Fa-f]{2}$/.test(hex)) {
      bytes.push(parseInt(hex, 16));
      i += 2;
    } else bytes.push(...encoder.encode(chars[i]));
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes));
  } catch {
    return undefined;
  }
}

// undefined 속성 제거. 해당 속성은 렌더러 기본값 적용
export const defined = <T extends object>(props: T) =>
  Object.fromEntries(Object.entries(props).filter(([, v]) => v !== undefined)) as T;

export function buildNode(
  field: Field,
  barcode: { moduleWidth: number; height: number }
): ChildLabelNode | string {
  const start = {
    fieldOriginX: field.x,
    fieldOriginY: field.y,
    fieldReverse: unless(field.reverse, false),
  };
  const { kind } = field;
  const hexDecoded =
    field.data !== undefined && field.hexIndicator !== undefined
      ? decodeHex(field.data, field.hexIndicator)
      : field.data;
  if (field.data !== undefined && hexDecoded === undefined) {
    return '^FH로 변환한 바이트열이 UTF-8이 아닙니다';
  }
  const text = hexDecoded;
  const [o, ...p] = kind?.args ?? [];
  const n = p.map(toInt);
  const fieldOrientation = (o || undefined) as 'N' | undefined;
  const moduleWidth = unless(barcode.moduleWidth, 2);

  if (kind && ['^GB', '^GC', '^GE', '^GD'].includes(kind.code)) {
    if (text !== undefined) return '그래픽 필드에는 ^FD를 둘 수 없습니다';
    const [a, b, c, d, e] = kind.args;
    if (kind.code === '^GC') {
      const lineColor = unless(c || undefined, 'B') as 'B' | undefined;
      return {
        type: 'circle',
        props: defined({
          ...start,
          diameter: toInt(a) ?? 3,
          thickness: unless(toInt(b), 1),
          lineColor,
        }),
      };
    }
    if (!a || !b) return '너비와 높이를 지정해야 합니다';
    const size = {
      width: Number(a),
      height: Number(b),
      thickness: unless(toInt(c), 1),
      lineColor: unless(d || undefined, 'B') as 'B' | undefined,
    };
    if (kind.code === '^GB') {
      return { type: 'box', props: defined({ ...start, ...size, radius: unless(toInt(e), 0) }) };
    }
    if (kind.code === '^GE') return { type: 'ellipse', props: defined({ ...start, ...size }) };
    const orientation = unless(e || undefined, 'R') as 'R' | undefined;
    return { type: 'diagonalLine', props: defined({ ...start, ...size, orientation }) };
  }

  if (text === undefined) return '^FD 데이터가 없습니다';
  const height = n[0] ?? barcode.height;

  switch (kind?.code) {
    case '^BC':
      return {
        type: 'code128',
        props: defined({
          ...start,
          text,
          height,
          moduleWidth,
          fieldOrientation,
          interpretationLine: yesNo(p[1], true),
          interpretationLineAbove: yesNo(p[2], false),
          checkDigit: yesNo(p[3], false),
          mode: unless(p[4] || undefined, 'N') as 'N' | undefined,
        }),
      };
    case '^BE':
      return {
        type: 'ean13',
        props: defined({
          ...start,
          text,
          height,
          moduleWidth,
          fieldOrientation,
          interpretationLine: yesNo(p[1], true),
          interpretationLineAbove: yesNo(p[2], false),
        }),
      };
    case '^BX': {
      if (!n[0]) return '모듈 크기를 지정해야 합니다';
      if (p[1] !== '200' || p[2] || p[3] || p[4] || p[6]) {
        return 'quality 200 외의 설정은 지원하지 않습니다';
      }
      // quality 200 이스케이프 문자는 펌웨어에 따라 _ 또는 ~. g=_ 지정 시에만 해석
      if (p[5] !== '_' && text.includes('_')) {
        return '_가 있는 데이터는 이스케이프 문자를 _로 지정해야 합니다';
      }
      if (text.replace(/__/g, '').includes('_'))
        return '__ 외의 이스케이프 시퀀스는 지원하지 않습니다';
      return {
        type: 'dataMatrix',
        props: defined({
          ...start,
          text: text.replace(/__/g, '_'),
          moduleSize: n[0],
          fieldOrientation,
        }),
      };
    }
    case '^BQ': {
      if (o && o !== 'N') return 'QR 코드는 회전을 지원하지 않습니다';
      const match = /^([HQML])A,(.*)$/s.exec(text);
      if (!match) return '데이터는 오류 정정 수준과 A(자동 입력)로 시작해야 합니다. 예: QA,텍스트';
      if (n[1] === undefined) return '확대 배율을 지정해야 합니다';
      return {
        type: 'qrCode',
        props: defined({
          ...start,
          text: match[2],
          model: unless(n[0], 2) as 1 | undefined,
          magnification: n[1],
          errorCorrectionLevel: unless(match[1], 'Q') as 'Q' | undefined,
          maskValue: unless(n[3], 7),
        }),
      };
    }
  }

  let font = {};
  if (field.font) {
    const [fontOrientation, h, w] = field.font.raw.slice(1).split(',');
    font = {
      fontInherit: false,
      fontName: field.font.raw[0],
      fontHeight: Number(h),
      fontWidth: Number(w),
      fieldOrientation: fontOrientation || undefined,
    };
  }
  if (!field.block) return { type: 'text', props: defined({ ...start, ...font, text }) };
  const [w, l, s, j, i] = field.block.args;
  // ^FB 이스케이프 복원: \\ → \, \& → 줄바꿈. 렌더러가 끝에 \&를 추가하므로 마지막 줄바꿈 제거
  const blockText = text
    .replace(/\\([\\&])/g, (_, char: string) => (char === '&' ? '\n' : '\\'))
    .replace(/\n$/, '');
  return {
    type: 'fieldBlock',
    props: defined({
      ...start,
      ...font,
      text: blockText,
      blockWidth: Number(w),
      maxLine: toInt(l) ?? 1,
      lineSpacing: unless(toInt(s), 0),
      align: unless(j || undefined, 'L') as 'L' | undefined,
      indent: unless(toInt(i), 0),
    }),
  };
}
