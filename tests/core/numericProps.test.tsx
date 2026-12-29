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

type NumericKeys<P> = {
  [K in keyof P]-?: NonNullable<P[K]> extends number ? K : never;
}[keyof P];

// numericKeys가 P의 숫자 속성을 모두 나열하지 않으면 타입 오류가 발생해 숫자 prop 추가 시 이 파일도 수정 필요
interface Case<P> {
  render: (props: P) => string;
  props: P;
  numericKeys: { [K in NumericKeys<P>]: true };
}

const defineCase = <P,>(c: Case<P>) => c as unknown as Case<Record<string, unknown>>;

type OwnFont<P> = Extract<P, { fontInherit: false }>;

const ownFont = { fontInherit: false, fontName: '0', fontWidth: 20, fontHeight: 20 } as const;
const fieldStart = { fieldOriginX: true, fieldOriginY: true } as const;

const CASES: Record<string, Case<Record<string, unknown>>> = {
  renderBox: defineCase<BoxCoreProps>({
    render: core.renderBox,
    props: { width: 100, height: 50 },
    numericKeys: { ...fieldStart, width: true, height: true, thickness: true, radius: true },
  }),
  renderCircle: defineCase<CircleCoreProps>({
    render: core.renderCircle,
    props: { diameter: 50 },
    numericKeys: { ...fieldStart, diameter: true, thickness: true },
  }),
  renderCode128: defineCase<Code128CoreProps>({
    render: (props) => core.renderCode128(props, defaultLabelContext),
    props: { text: 'ABC', height: 50 },
    numericKeys: { ...fieldStart, height: true, moduleWidth: true },
  }),
  renderComment: defineCase<CommentCoreProps>({
    render: core.renderComment,
    props: { text: 'note' },
    numericKeys: {},
  }),
  renderDataMatrix: defineCase<DataMatrixCoreProps>({
    render: (props) => core.renderDataMatrix(props, defaultLabelContext),
    props: { text: 'ABC' },
    numericKeys: { ...fieldStart, moduleSize: true },
  }),
  renderDiagonalLine: defineCase<DiagonalLineCoreProps>({
    render: core.renderDiagonalLine,
    props: { width: 50, height: 50 },
    numericKeys: { ...fieldStart, width: true, height: true, thickness: true },
  }),
  renderEan13: defineCase<Ean13CoreProps>({
    render: (props) => core.renderEan13(props, defaultLabelContext),
    props: { text: '123456789012', height: 50 },
    numericKeys: { ...fieldStart, height: true, moduleWidth: true },
  }),
  renderEllipse: defineCase<EllipseCoreProps>({
    render: core.renderEllipse,
    props: { width: 80, height: 40 },
    numericKeys: { ...fieldStart, width: true, height: true, thickness: true },
  }),
  renderFieldBlock: defineCase<OwnFont<FieldBlockCoreProps>>({
    render: (props) => core.renderFieldBlock(props, defaultLabelContext),
    props: { ...ownFont, text: 'A', blockWidth: 200, maxLine: 2 },
    numericKeys: {
      ...fieldStart,
      fontWidth: true,
      fontHeight: true,
      blockWidth: true,
      maxLine: true,
      lineSpacing: true,
      indent: true,
    },
  }),
  renderLabel: defineCase<LabelCoreProps>({
    render: (props) => core.renderLabel({ type: 'label', props, children: [] }),
    props: { width: 400, height: 300 },
    numericKeys: {
      width: true,
      height: true,
      offsetX: true,
      offsetY: true,
      defaultFontWidth: true,
      defaultFontHeight: true,
    },
  }),
  renderLine: defineCase<LineCoreProps>({
    render: core.renderLine,
    props: { length: 100, direction: 'horizontal' },
    numericKeys: { ...fieldStart, length: true, thickness: true },
  }),
  renderQrCode: defineCase<QrCodeCoreProps>({
    render: core.renderQrCode,
    props: { text: 'ABC' },
    numericKeys: { ...fieldStart, model: true, magnification: true, maskValue: true },
  }),
  renderText: defineCase<OwnFont<TextCoreProps>>({
    render: (props) => core.renderText(props, defaultLabelContext),
    props: { ...ownFont, text: 'A' },
    numericKeys: { ...fieldStart, fontWidth: true, fontHeight: true },
  }),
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

  describe.each(Object.entries(CASES))('%s', (_, { render, props, numericKeys }) => {
    it('유효한 props로 ZPL 생성', () => {
      expect(() => render(props)).not.toThrow();
    });

    const keys = Object.keys(numericKeys);
    if (keys.length === 0) return;

    const rows = keys.flatMap((key) =>
      [NaN, Infinity, -Infinity].map((value) => ({ label: String(value), key, value }))
    );

    it.each(rows)('$key가 $label이면 에러 throw', ({ key, value }) => {
      expect(() => render({ ...props, [key]: value })).toThrow(key);
    });
  });
});
