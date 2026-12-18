import { renderLabel } from '@zpl-kit/zpl-core';
import { describe, expect, it } from 'vitest';
import examples from '../config/examples.json';
import { toReactZplCode, toZplCoreCode } from './generate-code';
import { parseZpl } from './parse-zpl';

const SIZE = { width: 399, height: 199 };

function parsed(zpl: string, size = SIZE) {
  const result = parseZpl(zpl, size);
  if (!result.ok) throw new Error(JSON.stringify(result.problems));
  return result;
}

// new Function 본문은 import 문 사용 불가
function run(code: string): string {
  const body = code.replace(/^import .*$/m, '').replace('const zpl = ', 'return ');
  return new Function('renderLabel', body)(renderLabel);
}

describe('toZplCoreCode', () => {
  it.each(examples.map((example) => ({ label: example.label, example })))(
    '$label: 생성 코드를 실행하면 renderLabel 결과와 같음',
    ({ example }) => {
      const result = parsed(example.zpl, {
        width: example.widthMm * example.dpmm - 1,
        height: example.heightMm * example.dpmm - 1,
      });
      expect(run(toZplCoreCode(result))).toBe(renderLabel(result.label));
    }
  );

  it('자식 노드가 없으면 빈 children 배열 생성', () => {
    expect(toZplCoreCode(parsed('^XA^XZ'))).toBe(
      [
        "import { renderLabel } from '@zpl-kit/zpl-core';",
        '',
        'const zpl = renderLabel({',
        "  type: 'label',",
        '  props: { width: 399, height: 199 },',
        '  children: [],',
        '});',
        '',
      ].join('\n')
    );
  });

  it('^FX를 다음 자식 노드 앞 // 주석으로 변환하고 마지막 ^FX는 children 끝에 배치', () => {
    expect(toZplCoreCode(parsed('^XA^FX상단^FO0,0^GB10,10^FS^FX끝^XZ'))).toContain(
      [
        '    // 상단',
        "    { type: 'box', props: { fieldOriginX: 0, fieldOriginY: 0, width: 10, height: 10 } },",
        '    // 끝',
      ].join('\n')
    );
  });

  it("문자열에 ', \\, 줄바꿈이 있으면 이스케이프한 리터럴 생성", () => {
    const result = parsed("^XA^CFJ,30,30^FO0,0^FB100,2^FDit's\\&a\\\\b^FS^XZ");
    expect(toZplCoreCode(result)).toContain("text: 'it\\'s\\na\\\\b'");
    expect(run(toZplCoreCode(result))).toBe(renderLabel(result.label));
  });
});

describe('toReactZplCode', () => {
  it('노드 type을 컴포넌트로, text를 자식으로, ^FX를 JSX 주석으로 변환', () => {
    expect(
      toReactZplCode(parsed('^XA^CFJ,30,30^FX제목^FO10,20^FDABC^FS^FO0,0^GB10,10^FS^XZ'))
    ).toBe(
      [
        "import { Box, Text, ZplLabel } from '@zpl-kit/react-zpl';",
        '',
        'const label = (',
        '  <ZplLabel width={399} height={199}>',
        '    {/* 제목 */}',
        '    <Text fieldOriginX={10} fieldOriginY={20}>ABC</Text>',
        '    <Box fieldOriginX={0} fieldOriginY={0} width={10} height={10} />',
        '  </ZplLabel>',
        ');',
        '',
        'const zpl = ZplLabel.print(label);',
        '',
      ].join('\n')
    );
  });

  it('자식 노드가 없으면 ZplLabel을 스스로 닫음', () => {
    expect(toReactZplCode(parsed('^XA^XZ'))).toContain('  <ZplLabel width={399} height={199} />\n');
  });

  it.each([
    { label: '문자열', zpl: '^XA^FWR^XZ', form: '따옴표 속성', expected: 'labelOrientation="R"' },
    { label: '배열', zpl: '^XA^CI0^XZ', form: 'JSX 표현식', expected: "encoding={['0']}" },
    {
      label: 'true 값',
      zpl: '^XA^CFJ,30,30^FO0,0^FR^FDA^FS^XZ',
      form: '속성 이름만',
      expected: ' fieldReverse>',
    },
  ])('속성 값이 $label이면 $form으로 변환', ({ zpl, expected }) => {
    expect(toReactZplCode(parsed(zpl))).toContain(expected);
  });

  it.each([
    { label: '중괄호와 꺾쇠괄호', data: 'a{b}<c>', expected: "{'a{b}<c>'}" },
    { label: 'HTML 엔티티', data: 'x&amp;y', expected: "{'x&amp;y'}" },
  ])('자식 텍스트에 $label가 있으면 문자열 표현식으로 변환', ({ data, expected }) => {
    expect(toReactZplCode(parsed(`^XA^CFJ,30,30^FO0,0^FD${data}^FS^XZ`))).toContain(
      `    <Text fieldOriginX={0} fieldOriginY={0}>${expected}</Text>`
    );
  });

  it('같은 줄의 자식 텍스트에 앞뒤 공백이 있으면 그대로 유지', () => {
    expect(toReactZplCode(parsed('^XA^CFJ,30,30^FO0,0^FD x ^FS^XZ'))).toContain(
      '    <Text fieldOriginX={0} fieldOriginY={0}> x </Text>'
    );
  });

  it('^FX에 */가 있으면 JSX 주석이 끝나지 않도록 * /로 변환', () => {
    expect(toReactZplCode(parsed('^XA^FXa*/b^XZ'))).toContain('    {/* a* /b */}\n');
  });
});
