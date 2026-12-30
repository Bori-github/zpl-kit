import { describe, it, expect } from 'vitest';
import * as core from '@zpl-kit/zpl-core';
import type {
  BoxCoreProps,
  CircleCoreProps,
  Code128CoreProps,
  CommentCoreProps,
  DataMatrixCoreProps,
  DiagonalLineCoreProps,
  Ean13CoreProps,
  EllipseCoreProps,
  FieldBlockCoreProps,
  LabelCoreProps,
  LineCoreProps,
  QrCodeCoreProps,
  TextCoreProps,
} from '@zpl-kit/zpl-core';
import { defaultLabelContext } from './fixtures/context';

// 임의 문자열을 허용하는 `string` 타입 prop은 제외
type StringLiteralKeys<P> = {
  [K in keyof P]-?: [NonNullable<P[K]>] extends [never]
    ? never
    : NonNullable<P[K]> extends string
      ? string extends NonNullable<P[K]>
        ? never
        : K
      : never;
}[keyof P];

interface Case<P> {
  render: (props: P) => string;
  props: P;
  // 허용 값 목록에 없는 값
  stringProps: { [K in StringLiteralKeys<P>]: string };
}

const defineCase = <P,>(c: Case<P>) => c as unknown as Case<Record<string, unknown>>;

const isCase = (value: object): value is Case<Record<string, unknown>> =>
  typeof (value as { render?: unknown }).render === 'function';

type OwnFont<P> = Extract<P, { fontInherit: false }>;
type InheritFont<P> = Exclude<P, { fontInherit: false }>;

const INVALID = 'X';
const ownFont = { fontInherit: false, fontName: '0', fontWidth: 20, fontHeight: 20 } as const;
const fieldBlockProps = { text: 'A', blockWidth: 200, maxLine: 2 };

const CASES: Record<
  string,
  Case<Record<string, unknown>> | Record<string, Case<Record<string, unknown>>>
> = {
  renderBox: defineCase<BoxCoreProps>({
    render: core.renderBox,
    props: { width: 100, height: 50 },
    stringProps: { lineColor: INVALID },
  }),
  renderCircle: defineCase<CircleCoreProps>({
    render: core.renderCircle,
    props: { diameter: 50 },
    stringProps: { lineColor: INVALID },
  }),
  renderCode128: defineCase<Code128CoreProps>({
    render: (props) => core.renderCode128(props, defaultLabelContext),
    props: { text: 'ABC', height: 50 },
    stringProps: { fieldOrientation: INVALID, mode: INVALID },
  }),
  renderComment: defineCase<CommentCoreProps>({
    render: core.renderComment,
    props: { text: 'note' },
    stringProps: {},
  }),
  renderDataMatrix: defineCase<DataMatrixCoreProps>({
    render: (props) => core.renderDataMatrix(props, defaultLabelContext),
    props: { text: 'ABC' },
    stringProps: { fieldOrientation: INVALID },
  }),
  renderDiagonalLine: defineCase<DiagonalLineCoreProps>({
    render: core.renderDiagonalLine,
    props: { width: 50, height: 50 },
    stringProps: { orientation: INVALID, lineColor: INVALID },
  }),
  renderEan13: defineCase<Ean13CoreProps>({
    render: (props) => core.renderEan13(props, defaultLabelContext),
    props: { text: '123456789012', height: 50 },
    stringProps: { fieldOrientation: INVALID },
  }),
  renderEllipse: defineCase<EllipseCoreProps>({
    render: core.renderEllipse,
    props: { width: 80, height: 40 },
    stringProps: { lineColor: INVALID },
  }),
  renderFieldBlock: {
    '글꼴 지정': defineCase<OwnFont<FieldBlockCoreProps>>({
      render: (props) => core.renderFieldBlock(props, defaultLabelContext),
      props: { ...ownFont, ...fieldBlockProps },
      stringProps: { fieldOrientation: INVALID, align: INVALID },
    }),
    '라벨 기본 글꼴': defineCase<InheritFont<FieldBlockCoreProps>>({
      render: (props) => core.renderFieldBlock(props, defaultLabelContext),
      props: fieldBlockProps,
      stringProps: { fieldOrientation: INVALID, align: INVALID },
    }),
  },
  renderLabel: defineCase<LabelCoreProps>({
    render: (props) => core.renderLabel({ type: 'label', props, children: [] }),
    props: { width: 400, height: 300 },
    stringProps: { labelOrientation: INVALID },
  }),
  renderLine: defineCase<LineCoreProps>({
    render: core.renderLine,
    props: { length: 100, direction: 'horizontal' },
    stringProps: { direction: INVALID, lineColor: INVALID },
  }),
  renderQrCode: defineCase<QrCodeCoreProps>({
    render: core.renderQrCode,
    props: { text: 'ABC' },
    stringProps: { errorCorrectionLevel: INVALID },
  }),
  renderText: {
    '글꼴 지정': defineCase<OwnFont<TextCoreProps>>({
      render: (props) => core.renderText(props, defaultLabelContext),
      props: { ...ownFont, text: 'A' },
      stringProps: { fieldOrientation: INVALID },
    }),
    '라벨 기본 글꼴': defineCase<InheritFont<TextCoreProps>>({
      render: (props) => core.renderText(props, defaultLabelContext),
      props: { text: 'A' },
      stringProps: { fieldOrientation: INVALID },
    }),
  },
};

const DISPATCHERS = ['renderChildNode', 'renderChildren'];

describe('문자열 prop 입력 검사', () => {
  it('export된 render 함수마다 CASES 항목이 있음', () => {
    const renderers = Object.keys(core).filter(
      (name) => name.startsWith('render') && !DISPATCHERS.includes(name)
    );
    expect(new Set(Object.keys(CASES))).toEqual(new Set(renderers));
  });

  const cases = Object.entries(CASES).flatMap(([name, value]) =>
    isCase(value)
      ? [{ label: name, ...value }]
      : Object.entries(value).map(([variant, c]) => ({ label: `${name} (${variant})`, ...c }))
  );

  describe.each(cases)('$label', ({ render, props, stringProps }) => {
    it('유효한 props로 ZPL 생성', () => {
      expect(() => render(props)).not.toThrow();
    });

    const rows = Object.entries(stringProps).map(([key, value]) => ({ key, value }));
    if (rows.length === 0) return;

    it.each(rows)('$key가 허용 값 목록에 없는 $value이면 에러 throw', ({ key, value }) => {
      expect(() => render({ ...props, [key]: value })).toThrow(new RegExp(`\\b${key}[는은] `));
    });
  });
});
