import { describe, expect, it } from 'vitest';
import { renderLabel, type ChildLabelNode, type LabelCoreProps } from '@zpl-kit/zpl-core';

const childNodes: ChildLabelNode[] = [
  { type: 'text', props: { text: 'A' } },
  { type: 'circle', props: { diameter: 50 } },
];

const size = { width: 400, height: 300 };
const defaultZpl =
  '^XA^PW400^LL300^FWN^LH0,0^CI28^CFJ,30,30^FO0,0^AJN,30,30^FDA^FS^FO0,0^GC50,1,B^FS^XZ';

const label = (props: LabelCoreProps) =>
  renderLabel({ type: 'label', props, children: childNodes });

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

    it.each([
      { label: '두 글자(JJ)', value: 'JJ' },
      { label: '소문자(j)', value: 'j' },
      { label: 'ZPL 명령 포함(0^XZ)', value: '0^XZ' },
    ])('defaultFontName이 $label이면 에러 throw', ({ value }) => {
      expect(() => label({ ...size, defaultFontName: value })).toThrow(
        `defaultFontName는 A~Z, 0~9 중 한 글자여야 합니다. (defaultFontName=${value})`
      );
    });

    it('encoding을 지정하면 ^CI에 쉼표로 연결해 출력', () => {
      expect(label({ ...size, encoding: ['0', '36'] })).toContain('^LH0,0^CI0,36^CF');
    });

    it.each([
      { label: '빈 배열', encoding: [] },
      { label: '숫자가 아닌 항목 포함', encoding: ['28', 'a'] },
      { label: 'ZPL 명령 포함', encoding: ['28^XZ'] },
      { label: '배열이 아닌 값', encoding: '28' as unknown as string[] },
    ])('encoding이 $label이면 에러 throw', ({ encoding }) => {
      expect(() => label({ ...size, encoding })).toThrow(
        `renderLabel: encoding은 숫자 문자열을 하나 이상 담은 배열이어야 합니다. (encoding=${JSON.stringify(encoding)})`
      );
    });

    it('encoding의 첫 항목이 36 초과이면 에러 throw', () => {
      expect(() => label({ ...size, encoding: ['99'] })).toThrow(
        'renderLabel: encoding[0]는 0~36 정수여야 합니다. (encoding[0]=99)'
      );
    });
  });
});
