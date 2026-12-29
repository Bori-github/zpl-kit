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

//  `never` 타입의 속성은 `NonNullable<never> extends number` 조건에서 제외되지 않으므로 먼저 필터링
type NumericKeys<P> = {
  [K in keyof P]-?: [NonNullable<P[K]>] extends [never]
    ? never
    : NonNullable<P[K]> extends number
      ? K
      : never;
}[keyof P];

interface Case<P> {
  render: (props: P) => string;
  props: P;
  // 상한보다 1 큰 값 사용. 상한이 없는 경우 null을 사용하고 이유를 주석으로 명시
  numericProps: { [K in NumericKeys<P>]: number | null };
}

const defineCase = <P,>(c: Case<P>) => c as unknown as Case<Record<string, unknown>>;

const isCase = (value: object): value is Case<Record<string, unknown>> =>
  typeof (value as { render?: unknown }).render === 'function';

type OwnFont<P> = Extract<P, { fontInherit: false }>;
type InheritFont<P> = Exclude<P, { fontInherit: false }>;

const ownFont = { fontInherit: false, fontName: '0', fontWidth: 20, fontHeight: 20 } as const;
const OVER_MAX_DOTS = 32001;
const fieldStart = { fieldOriginX: OVER_MAX_DOTS, fieldOriginY: OVER_MAX_DOTS };

const fieldBlockProps = { text: 'A', blockWidth: 200, maxLine: 2 };
const fieldBlockNumericProps = {
  ...fieldStart,
  // ^FB 너비 상한은 라벨 너비이고 라벨 너비에 고정 상한이 없음
  blockWidth: null,
  maxLine: 10000,
  lineSpacing: 10000,
  indent: 10000,
};

const CASES: Record<
  string,
  Case<Record<string, unknown>> | Record<string, Case<Record<string, unknown>>>
> = {
  renderBox: defineCase<BoxCoreProps>({
    render: core.renderBox,
    props: { width: 100, height: 50 },
    numericProps: {
      ...fieldStart,
      width: OVER_MAX_DOTS,
      height: OVER_MAX_DOTS,
      thickness: OVER_MAX_DOTS,
      radius: 9,
    },
  }),
  renderCircle: defineCase<CircleCoreProps>({
    render: core.renderCircle,
    props: { diameter: 50 },
    numericProps: { ...fieldStart, diameter: 4096, thickness: 4096 },
  }),
  renderCode128: defineCase<Code128CoreProps>({
    render: (props) => core.renderCode128(props, defaultLabelContext),
    props: { text: 'ABC', height: 50 },
    numericProps: { ...fieldStart, height: OVER_MAX_DOTS, moduleWidth: 11 },
  }),
  renderComment: defineCase<CommentCoreProps>({
    render: core.renderComment,
    props: { text: 'note' },
    numericProps: {},
  }),
  renderDataMatrix: defineCase<DataMatrixCoreProps>({
    render: (props) => core.renderDataMatrix(props, defaultLabelContext),
    props: { text: 'ABC' },
    numericProps: { ...fieldStart, moduleSize: OVER_MAX_DOTS },
  }),
  renderDiagonalLine: defineCase<DiagonalLineCoreProps>({
    render: core.renderDiagonalLine,
    props: { width: 50, height: 50 },
    numericProps: {
      ...fieldStart,
      width: OVER_MAX_DOTS,
      height: OVER_MAX_DOTS,
      thickness: OVER_MAX_DOTS,
    },
  }),
  renderEan13: defineCase<Ean13CoreProps>({
    render: (props) => core.renderEan13(props, defaultLabelContext),
    props: { text: '123456789012', height: 50 },
    numericProps: { ...fieldStart, height: OVER_MAX_DOTS, moduleWidth: 11 },
  }),
  renderEllipse: defineCase<EllipseCoreProps>({
    render: core.renderEllipse,
    props: { width: 80, height: 40 },
    numericProps: { ...fieldStart, width: 4096, height: 4096, thickness: 4096 },
  }),
  renderFieldBlock: {
    '글꼴 지정': defineCase<OwnFont<FieldBlockCoreProps>>({
      render: (props) => core.renderFieldBlock(props, defaultLabelContext),
      props: { ...ownFont, ...fieldBlockProps },
      numericProps: {
        ...fieldBlockNumericProps,
        fontWidth: OVER_MAX_DOTS,
        fontHeight: OVER_MAX_DOTS,
      },
    }),
    '라벨 기본 글꼴': defineCase<InheritFont<FieldBlockCoreProps>>({
      render: (props) => core.renderFieldBlock(props, defaultLabelContext),
      props: fieldBlockProps,
      numericProps: fieldBlockNumericProps,
    }),
  },
  renderLabel: defineCase<LabelCoreProps>({
    render: (props) => core.renderLabel({ type: 'label', props, children: [] }),
    props: { width: 400, height: 300 },
    numericProps: {
      // ^PW 상한은 프린터마다 달라 검사하지 않음
      width: null,
      height: OVER_MAX_DOTS,
      offsetX: OVER_MAX_DOTS,
      offsetY: OVER_MAX_DOTS,
      defaultFontWidth: OVER_MAX_DOTS,
      defaultFontHeight: OVER_MAX_DOTS,
    },
  }),
  renderLine: defineCase<LineCoreProps>({
    render: core.renderLine,
    props: { length: 100, direction: 'horizontal' },
    numericProps: { ...fieldStart, length: OVER_MAX_DOTS, thickness: OVER_MAX_DOTS },
  }),
  renderQrCode: defineCase<QrCodeCoreProps>({
    render: core.renderQrCode,
    props: { text: 'ABC' },
    numericProps: { ...fieldStart, model: 3, magnification: 101, maskValue: 8 },
  }),
  renderText: {
    '글꼴 지정': defineCase<OwnFont<TextCoreProps>>({
      render: (props) => core.renderText(props, defaultLabelContext),
      props: { ...ownFont, text: 'A' },
      numericProps: { ...fieldStart, fontWidth: OVER_MAX_DOTS, fontHeight: OVER_MAX_DOTS },
    }),
    '라벨 기본 글꼴': defineCase<InheritFont<TextCoreProps>>({
      render: (props) => core.renderText(props, defaultLabelContext),
      props: { text: 'A' },
      numericProps: fieldStart,
    }),
  },
};

// 노드 종류별 분기 함수는 숫자 prop을 받지 않으므로 제외
const DISPATCHERS = ['renderChildNode', 'renderChildren'];

describe('숫자 prop 입력 검사', () => {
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

  describe.each(cases)('$label', ({ render, props, numericProps }) => {
    it('유효한 props로 ZPL 생성', () => {
      expect(() => render(props)).not.toThrow();
    });

    const keys = Object.keys(numericProps);
    if (keys.length === 0) return;

    const rows = keys.flatMap((key) =>
      [NaN, Infinity, -Infinity].map((value) => ({ label: String(value), key, value }))
    );

    const messageOf = (key: string) => new RegExp(`\\b${key}[는은] `);

    it.each(rows)('$key가 $label이면 에러 throw', ({ key, value }) => {
      expect(() => render({ ...props, [key]: value })).toThrow(messageOf(key));
    });

    const overMaxRows = Object.entries(numericProps).flatMap(([key, value]) =>
      value === null ? [] : [{ label: `상한 초과(${value})`, key, value }]
    );

    it.each(overMaxRows)('$key가 $label이면 에러 throw', ({ key, value }) => {
      expect(() => render({ ...props, [key]: value })).toThrow(messageOf(key));
    });
  });
});
