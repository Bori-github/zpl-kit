import {
  createContext,
  createElement,
  forwardRef,
  Fragment,
  lazy,
  memo,
  useContext,
  useMemo,
  type FunctionComponent,
  type ReactNode,
} from 'react';
import { describe, expect, it } from 'vitest';
import { renderLabel, type ChildLabelNode, type LabelCoreProps } from '@zpl-kit/zpl-core';
import {
  Box,
  Circle,
  Code128,
  DataMatrix,
  DiagonalLine,
  Ean13,
  Ellipse,
  FieldBlock,
  Line,
  QrCode,
  Text,
  ZplLabel,
} from '@zpl-kit/react-zpl';

const childNodes: ChildLabelNode[] = [
  { type: 'text', props: { text: 'A' } },
  { type: 'circle', props: { diameter: 50 } },
];

const size = { width: 400, height: 300 };
const defaultZpl =
  '^XA^PW400^LL300^FWN^LH0,0^CI28^CFJ,30,30^FO0,0^AJN,30,30^FDA^FS^FO0,0^GC50,1,B^FS^XZ';

const label = (props: LabelCoreProps) =>
  renderLabel({ type: 'label', props, children: childNodes });

/** React 18 타입은 비동기 컴포넌트를 createElement 인자로 허용하지 않아 타입만 변환 */
const asAsync = <P,>(component: (props: P) => Promise<ReactNode>) =>
  component as unknown as FunctionComponent<P>;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('ZplLabel', () => {
  describe('renderLabel', () => {
    it('기본값으로 ^FWN, ^LH0,0, ^CI28, ^CFJ,30,30 출력 후 자식 노드를 구분자 없이 연결', () => {
      expect(label(size)).toBe(defaultZpl);
    });

    it('라벨 설정을 지정하면 ^FW, ^CF와 자식 ^A가 같은 방향, 폰트 값 사용', () => {
      expect(
        label({
          ...size,
          offsetX: 10,
          offsetY: 5,
          labelOrientation: 'R',
          defaultFontName: '0',
          defaultFontWidth: 40,
          defaultFontHeight: 50,
        })
      ).toBe(
        '^XA^PW400^LL300^FWR^LH10,5^CI28^CF0,50,40^FO0,0^A0R,50,40^FDA^FS^FO0,0^GC50,1,B^FS^XZ'
      );
    });

    it('방향, 폰트 설정이 null이면 기본값 사용', () => {
      const props = {
        ...size,
        labelOrientation: null,
        defaultFontName: null,
      } as unknown as LabelCoreProps;

      expect(label(props)).toBe(defaultZpl);
    });

    it('offsetX, offsetY가 null이면 기본값 0 사용', () => {
      const props = { ...size, offsetX: null, offsetY: null } as unknown as LabelCoreProps;

      expect(label(props)).toBe(defaultZpl);
    });

    it('라벨 크기, 원점, 기본 폰트 크기가 범위 밖이면 에러 throw', () => {
      expect(() => label({ ...size, width: 1 })).toThrow(
        'renderLabel: width는 2 이상이어야 합니다. (width=1)'
      );
      expect(() => label({ ...size, height: 32001 })).toThrow(
        'renderLabel: height는 1~32000 사이여야 합니다. (height=32001)'
      );
      expect(() => label({ ...size, offsetX: -1 })).toThrow(
        'renderLabel: offsetX는 0~32000 사이여야 합니다. (offsetX=-1)'
      );
      expect(() => label({ ...size, defaultFontWidth: NaN })).toThrow(
        'renderLabel: defaultFontWidth는 0~32000 사이여야 합니다. (defaultFontWidth=NaN)'
      );
    });
  });

  describe('print', () => {
    it('React 트리를 renderLabel과 같은 ZPL로 변환', () => {
      const element = createElement(
        ZplLabel,
        size,
        createElement(Text, null, 'A'),
        createElement(Circle, { diameter: 50 })
      );

      expect(ZplLabel.print(element)).toBe(defaultZpl);
    });

    const printField = (child: ReturnType<typeof createElement>) =>
      ZplLabel.print(createElement(ZplLabel, size, child)).match(/\^FO.*\^FS/)?.[0];

    it.each([
      {
        label: 'Box',
        element: createElement(Box, { width: 120, height: 60, radius: 2 }),
        zpl: '^FO0,0^GB120,60,1,B,2^FS',
      },
      {
        label: 'Line',
        element: createElement(Line, { length: 100, direction: 'horizontal' }),
        zpl: '^FO0,0^GB100,1,1,B,0^FS',
      },
      {
        label: 'DiagonalLine',
        element: createElement(DiagonalLine, { width: 30, height: 30 }),
        zpl: '^FO0,0^GD30,30,1,B,R^FS',
      },
      {
        label: 'Ellipse',
        element: createElement(Ellipse, { width: 80, height: 40 }),
        zpl: '^FO0,0^GE80,40,1,B^FS',
      },
      {
        label: 'Code128',
        element: createElement(Code128, { height: 100 }, 'CODE128'),
        zpl: '^FO0,0^BY2^BCN,100,Y,N,N,N^FDCODE128^FS',
      },
      {
        label: 'Ean13',
        element: createElement(Ean13, { height: 100 }, '590123412345'),
        zpl: '^FO0,0^BY2^BEN,100,Y,N^FD590123412345^FS',
      },
      {
        label: 'DataMatrix',
        element: createElement(DataMatrix, null, 'DATAMATRIX'),
        zpl: '^FO0,0^BXN,10,200,,,,_^FDDATAMATRIX^FS',
      },
    ])('$label: 해당 노드 타입으로 변환', ({ element, zpl }) => {
      expect(printField(element)).toBe(zpl);
    });

    it('Text: 문자열, 숫자 자식(합계 {n}개)을 하나의 ^FD 데이터로 결합', () => {
      expect(printField(createElement(Text, null, '합계 ', 5, '개'))).toBe(
        '^FO0,0^AJN,30,30^FD합계 5개^FS'
      );
    });

    it('QrCode: 문자열, 숫자 자식을 하나의 ^FD 데이터로 결합', () => {
      expect(printField(createElement(QrCode, null, 'https://example.com/?id=', 5))).toBe(
        '^FO0,0^BQN,2,5,Q,7^FDQA,https://example.com/?id=5^FS'
      );
    });

    it('FieldBlock: 문자열, 숫자 자식을 결합하고 줄바꿈 문자를 \\&로 변환', () => {
      expect(
        printField(createElement(FieldBlock, { blockWidth: 300, maxLine: 2 }, '수량\n', 5))
      ).toBe('^FO0,0^AJN,30,30^FB300,2,0,L,0^FD수량\\&5\\&^FS');
    });

    it('Text: 문자열, 숫자 외 자식이면 에러 throw', () => {
      expect(() => printField(createElement(Text, null, createElement('b', null, 'A')))).toThrow(
        'Text: 자식은 문자열 또는 숫자여야 합니다.'
      );
    });

    it('Text, QrCode: 자식이 없거나 빈 문자열이면 에러 throw', () => {
      expect(() => printField(createElement(Text, null))).toThrow(
        'Text: 자식은 비어 있을 수 없습니다.'
      );
      expect(() => printField(createElement(Text, null, ''))).toThrow(
        'Text: 자식은 비어 있을 수 없습니다.'
      );
      expect(() => printField(createElement(QrCode, null))).toThrow(
        'QrCode: 자식은 비어 있을 수 없습니다.'
      );
    });

    it('displayName이 같은 다른 컴포넌트는 ZPL 요소로 처리하지 않고 자식만 변환', () => {
      const OtherBox = ({ children }: { children?: ReactNode }) => children;
      OtherBox.displayName = 'Box';

      expect(printField(createElement(OtherBox, null, createElement(Text, null, 'A')))).toBe(
        '^FO0,0^AJN,30,30^FDA^FS'
      );
    });

    it('사용자 컴포넌트는 렌더링 결과의 ZPL 요소를 변환', () => {
      const Price = ({ value }: { value: number }) => createElement(Text, null, value, '원');

      expect(printField(createElement(Price, { value: 1000 }))).toBe(
        '^FO0,0^AJN,30,30^FD1000원^FS'
      );
    });

    it('다른 패키지 사본의 컴포넌트도 Symbol.for 표시로 변환', () => {
      const CopiedText = () => null;
      Object.assign(CopiedText, {
        [Symbol.for('zpl-kit.toNode')]: ({ children }: { children: string }) => ({
          type: 'text',
          props: { text: children },
        }),
      });

      expect(printField(createElement(CopiedText, null, 'A'))).toBe('^FO0,0^AJN,30,30^FDA^FS');
    });

    const UserText = () => createElement(Text, null, 'A');

    it.each([
      { label: 'memo', element: createElement(memo(UserText)) },
      { label: 'forwardRef', element: createElement(forwardRef(UserText)) },
      { label: 'memo와 forwardRef', element: createElement(memo(forwardRef(UserText))) },
    ])('$label로 감싼 사용자 컴포넌트는 렌더링 결과의 ZPL 요소를 변환', ({ element }) => {
      expect(printField(element)).toBe('^FO0,0^AJN,30,30^FDA^FS');
    });

    it('memo로 감싼 zpl-kit 컴포넌트도 ZPL 요소로 변환', () => {
      expect(printField(createElement(memo(Text), null, 'A'))).toBe('^FO0,0^AJN,30,30^FDA^FS');
    });

    it('memo로 감싼 ZplLabel을 renderLabel과 같은 ZPL로 변환', () => {
      const element = createElement(
        memo(ZplLabel),
        size,
        createElement(Text, null, 'A'),
        createElement(Circle, { diameter: 50 })
      );

      expect(ZplLabel.print(element)).toBe(defaultZpl);
    });

    it('React.lazy 컴포넌트가 있으면 에러 throw', () => {
      const Lazy = lazy(async () => ({ default: () => createElement(Text, null, 'A') }));

      expect(() => printField(createElement(Lazy))).toThrow(
        'ZplLabel: React.lazy 컴포넌트를 지원하지 않습니다.'
      );
    });

    it('비동기 컴포넌트가 있으면 에러 throw', () => {
      const AsyncText = asAsync(async () => createElement(Text, null, 'A'));

      expect(() => printField(createElement(AsyncText))).toThrow(
        'ZplLabel.print: 비동기 컴포넌트를 지원하지 않습니다. ZplLabel.printAsync()를 사용하세요.'
      );
    });

    it('비동기 컴포넌트가 실패하면 처리되지 않은 거부 없이 에러 throw', async () => {
      const Failing = asAsync(async () => {
        await delay(1);
        throw new Error('조회 실패');
      });

      expect(() => printField(createElement(Failing))).toThrow(
        'ZplLabel.print: 비동기 컴포넌트를 지원하지 않습니다.'
      );
      await delay(10);
    });

    const UserLabel = () =>
      createElement(
        ZplLabel,
        size,
        createElement(Text, null, 'A'),
        createElement(Circle, { diameter: 50 })
      );

    it('ZplLabel을 반환하는 컴포넌트를 전달하면 renderLabel과 같은 ZPL로 변환', () => {
      const Wrapper = () => createElement(UserLabel);

      expect(ZplLabel.print(createElement(UserLabel))).toBe(defaultZpl);
      expect(ZplLabel.print(createElement(memo(UserLabel)))).toBe(defaultZpl);
      expect(ZplLabel.print(createElement(Wrapper))).toBe(defaultZpl);
    });

    it('최상위 요소가 ZplLabel이 아니면 에러 throw', () => {
      const TwoLabels = (() => [
        createElement(UserLabel, { key: 1 }),
        createElement(UserLabel, { key: 2 }),
      ]) as unknown as FunctionComponent;
      const FragmentLabel = () => createElement(Fragment, null, createElement(UserLabel));
      const DivLabel = () => createElement('div', null, createElement(UserLabel));
      const fragmentRoot = createElement(Fragment, null, createElement(UserLabel));
      const message = 'ZplLabel.print: 최상위 요소는 ZplLabel이어야 합니다.';

      expect(() => ZplLabel.print(createElement('div'))).toThrow(message);
      expect(() => ZplLabel.print(fragmentRoot)).toThrow(message);
      expect(() => ZplLabel.print(null as never)).toThrow(message);
      expect(() => ZplLabel.print(createElement(UserText))).toThrow(message);
      expect(() => ZplLabel.print(createElement(TwoLabels))).toThrow(message);
      expect(() => ZplLabel.print(createElement(FragmentLabel))).toThrow(message);
      expect(() => ZplLabel.print(createElement(DivLabel))).toThrow(message);
    });

    it('자기 자신을 반환하는 컴포넌트가 있으면 에러 throw', () => {
      const Loop = (): ReturnType<typeof createElement> => createElement(Loop);
      const message =
        'ZplLabel: 컴포넌트 전개가 최대 깊이(1000단계)를 초과했습니다. 컴포넌트가 자기 자신을 반환하는지 확인하세요.';

      expect(() => ZplLabel.print(createElement(Loop))).toThrow(message);
      expect(() => printField(createElement(Loop))).toThrow(message);
    });

    it('비동기 컴포넌트를 최상위로 전달하면 에러 throw', () => {
      const AsyncLabel = asAsync(async () => createElement(UserLabel));

      expect(() => ZplLabel.print(createElement(AsyncLabel))).toThrow(
        'ZplLabel.print: 비동기 컴포넌트를 지원하지 않습니다. ZplLabel.printAsync()를 사용하세요.'
      );
    });

    it('ZplLabel이 중첩되면 에러 throw', () => {
      const InnerLabel = () => createElement(ZplLabel, { width: 800, height: 600 });

      expect(() => printField(createElement(InnerLabel))).toThrow(
        'ZplLabel: ZplLabel은 중첩해서 사용할 수 없습니다.'
      );
      expect(() => printField(createElement(memo(ZplLabel), size))).toThrow(
        'ZplLabel: ZplLabel은 중첩해서 사용할 수 없습니다.'
      );
    });

    it('Fragment 안의 ZPL 요소를 변환', () => {
      expect(printField(createElement(Fragment, null, createElement(Text, null, 'A')))).toBe(
        '^FO0,0^AJN,30,30^FDA^FS'
      );
    });

    it('라벨 안에 호스트 요소가 있으면 에러 throw', () => {
      const SpanText = () => createElement('span', null, createElement(Text, null, 'A'));

      expect(() => printField(createElement('div', null, createElement(Text, null, 'A')))).toThrow(
        'ZplLabel: 라벨 안에 호스트 요소(<div>)를 사용할 수 없습니다.'
      );
      expect(() => printField(createElement(SpanText))).toThrow(
        'ZplLabel: 라벨 안에 호스트 요소(<span>)를 사용할 수 없습니다.'
      );
    });
    it('컴포넌트에서 훅을 사용하면 에러 throw', () => {
      const MemoLabel = () => {
        const text = useMemo(() => 'A', []);
        return createElement(ZplLabel, size, createElement(Text, null, text));
      };
      const TextContext = createContext('A');
      const ContextText = () => createElement(Text, null, useContext(TextContext));

      expect(() => ZplLabel.print(createElement(MemoLabel))).toThrow(
        'ZplLabel: 라벨 컴포넌트에서는 훅(useMemo)을 사용할 수 없습니다.'
      );
      expect(() => ZplLabel.print(createElement(MemoLabel))).toThrow(TypeError);
      expect(() => printField(createElement(ContextText))).toThrow(
        'ZplLabel: 라벨 컴포넌트에서는 훅(useContext)을 사용할 수 없습니다.'
      );
    });

    it.each([
      { label: 'V8', message: "Cannot read properties of null (reading 'useState')" },
      { label: 'Hermes', message: "Cannot read property 'useState' of null" },
      { label: 'JavaScriptCore', message: "null is not an object (evaluating 'H.useState')" },
      { label: 'SpiderMonkey', message: 'can\'t access property "useState", H is null' },
    ])('$label 형식의 훅 호출 실패 TypeError이면 에러 throw', ({ message }) => {
      const Failing = () => {
        throw new TypeError(message);
      };

      expect(() => printField(createElement(Failing))).toThrow(
        'ZplLabel: 라벨 컴포넌트에서는 훅(useState)을 사용할 수 없습니다.'
      );
    });

    it('훅 호출 외의 TypeError는 그대로 throw', () => {
      const config = null as unknown as { useCache: boolean };
      const CacheText = () => createElement(Text, null, String(config.useCache));

      expect(() => printField(createElement(CacheText))).toThrow("reading 'useCache'");
    });
  });

  describe('printAsync', () => {
    const printFieldsAsync = async (...children: ReturnType<typeof createElement>[]) =>
      (await ZplLabel.printAsync(createElement(ZplLabel, size, ...children))).match(
        /\^FO.*\^FS/
      )?.[0];

    it('비동기 컴포넌트가 없으면 print()와 같은 ZPL로 변환', async () => {
      const element = createElement(
        ZplLabel,
        size,
        createElement(Text, null, 'A'),
        createElement(Circle, { diameter: 50 })
      );

      await expect(ZplLabel.printAsync(element)).resolves.toBe(defaultZpl);
    });

    it('비동기 컴포넌트의 완료 값을 ZPL 요소로 변환', async () => {
      const Price = asAsync(async ({ value }: { value: number }) => {
        await delay(1);
        return createElement(Text, null, value, '원');
      });

      await expect(printFieldsAsync(createElement(Price, { value: 1000 }))).resolves.toBe(
        '^FO0,0^AJN,30,30^FD1000원^FS'
      );
    });

    it('비동기 컴포넌트 안의 비동기 컴포넌트도 변환', async () => {
      const Inner = asAsync(async () => createElement(Text, null, 'A'));
      const Outer = asAsync(async () => createElement(Inner));

      await expect(printFieldsAsync(createElement(Outer))).resolves.toBe('^FO0,0^AJN,30,30^FDA^FS');
    });

    it('형제 비동기 컴포넌트는 완료 순서와 관계없이 선언한 순서대로 변환', async () => {
      const Slow = asAsync(async () => {
        await delay(20);
        return createElement(Text, null, 'A');
      });
      const Fast = asAsync(async () => createElement(Text, null, 'B'));

      await expect(printFieldsAsync(createElement(Slow), createElement(Fast))).resolves.toBe(
        '^FO0,0^AJN,30,30^FDA^FS^FO0,0^AJN,30,30^FDB^FS'
      );
    });

    it('일반 컴포넌트와 비동기 컴포넌트가 섞여 있으면 선언한 순서대로 변환', async () => {
      const Slow = asAsync(async () => {
        await delay(20);
        return createElement(Text, null, 'A');
      });
      const Plain = () => createElement(Text, null, 'B');
      const Fast = asAsync(async () => createElement(Text, null, 'C'));

      await expect(
        printFieldsAsync(createElement(Slow), createElement(Plain), createElement(Fast))
      ).resolves.toBe('^FO0,0^AJN,30,30^FDA^FS^FO0,0^AJN,30,30^FDB^FS^FO0,0^AJN,30,30^FDC^FS');
    });

    it('비동기 컴포넌트에서 에러가 발생하면 printAsync()도 실패', async () => {
      const Failing = asAsync(async () => {
        throw new Error('조회 실패');
      });

      await expect(printFieldsAsync(createElement(Failing))).rejects.toThrow('조회 실패');
    });

    it('ZplLabel을 반환하는 비동기 컴포넌트를 전달하면 renderLabel과 같은 ZPL로 변환', async () => {
      const AsyncLabel = asAsync(async () => {
        await delay(1);
        return createElement(
          ZplLabel,
          size,
          createElement(Text, null, 'A'),
          createElement(Circle, { diameter: 50 })
        );
      });

      await expect(ZplLabel.printAsync(createElement(AsyncLabel))).resolves.toBe(defaultZpl);
    });

    it('최상위 요소가 ZplLabel이 아니면 에러 throw', async () => {
      const AsyncText = asAsync(async () => createElement(Text, null, 'A'));
      const message = 'ZplLabel.printAsync: 최상위 요소는 ZplLabel이어야 합니다.';

      await expect(ZplLabel.printAsync(createElement(AsyncText))).rejects.toThrow(message);
      await expect(ZplLabel.printAsync(null as never)).rejects.toThrow(message);
    });

    it('자기 자신을 반환하는 컴포넌트가 있으면 에러 throw', async () => {
      const Loop = asAsync(
        async (): Promise<ReturnType<typeof createElement>> => createElement(Loop)
      );
      const message =
        'ZplLabel: 컴포넌트 전개가 최대 깊이(1000단계)를 초과했습니다. 컴포넌트가 자기 자신을 반환하는지 확인하세요.';

      await expect(ZplLabel.printAsync(createElement(Loop))).rejects.toThrow(message);
      await expect(printFieldsAsync(createElement(Loop))).rejects.toThrow(message);
    });

    it('ZplLabel이 중첩되면 에러 throw', async () => {
      const InnerLabel = asAsync(async () => createElement(ZplLabel, { width: 800, height: 600 }));

      await expect(printFieldsAsync(createElement(InnerLabel))).rejects.toThrow(
        'ZplLabel: ZplLabel은 중첩해서 사용할 수 없습니다.'
      );
    });

    it('라벨 안에 호스트 요소가 있으면 에러 throw', async () => {
      const DivText = asAsync(async () =>
        createElement('div', null, createElement(Text, null, 'A'))
      );

      await expect(printFieldsAsync(createElement(DivText))).rejects.toThrow(
        'ZplLabel: 라벨 안에 호스트 요소(<div>)를 사용할 수 없습니다.'
      );
    });

    it('컴포넌트에서 훅을 사용하면 에러 throw', async () => {
      const MemoText = asAsync(async () => {
        const text = useMemo(() => 'A', []);
        return createElement(Text, null, text);
      });

      await expect(printFieldsAsync(createElement(MemoText))).rejects.toThrow(
        'ZplLabel: 라벨 컴포넌트에서는 훅(useMemo)을 사용할 수 없습니다.'
      );
    });

    it('await하지 않은 비동기 컴포넌트 결과를 전달하면 에러 throw', async () => {
      const UserLabel = async () => createElement(ZplLabel, size, createElement(Text, null, 'A'));

      await expect(ZplLabel.printAsync(UserLabel() as never)).rejects.toThrow(
        'ZplLabel.printAsync: Promise를 전달할 수 없습니다. await한 결과를 전달하세요.'
      );
    });
  });
});
