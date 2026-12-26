import { describe, expect, it } from 'vitest';
import { toReactZplCode, toZplCoreCode } from './generate-code';
import { parseZpl } from './parse-zpl';
import { conversionStatus, convertZpl } from './use-zpl-conversion';

const SOURCE = { zpl: '^XA^FO0,0^GB10,10^FS^XZ', width: 400, height: 200, index: 0 };
const BROKEN = { ...SOURCE, zpl: '^XA^B3^XZ' };

describe('convertZpl', () => {
  it('ZPL에 문제가 없으면 zpl-core, react-zpl 코드 생성', () => {
    const result = parseZpl(SOURCE.zpl, { width: SOURCE.width, height: SOURCE.height });
    if (!result.ok) throw new Error(JSON.stringify(result.problems));
    expect(convertZpl(SOURCE).code).toEqual({
      core: toZplCoreCode(result),
      react: toReactZplCode(result),
    });
  });

  it('ZPL에 문제가 있으면 코드 없이 문제 목록 반환', () => {
    const conversion = convertZpl(BROKEN);
    expect(conversion.code).toBeNull();
    expect(conversion.result).toEqual({
      ok: false,
      problems: [{ line: 1, command: '^B3', message: '아직 지원하지 않는 명령입니다.' }],
    });
  });

  it('다른 라벨에 문제가 있으면 선택한 라벨 코드는 생성하고 모든 라벨의 문제 반환', () => {
    const conversion = convertZpl({ ...SOURCE, zpl: `${SOURCE.zpl}\n^XA^B3^XZ` });
    expect(conversion.code).not.toBeNull();
    expect(conversion.problems).toEqual([
      { line: 2, command: '^B3', message: '아직 지원하지 않는 명령입니다.' },
    ]);
  });
});

describe('conversionStatus', () => {
  it('변환하지 않았으면 idle', () => {
    expect(conversionStatus(null, SOURCE)).toBe('idle');
  });

  it('변환한 ZPL, 크기, 라벨 번호와 현재 값이 같으면 done', () => {
    expect(conversionStatus(convertZpl(SOURCE), { ...SOURCE })).toBe('done');
  });

  it.each([
    { label: 'ZPL', current: { ...SOURCE, zpl: '^XA^XZ' } },
    { label: '너비 값', current: { ...SOURCE, width: 800 } },
    { label: '높이 값', current: { ...SOURCE, height: 400 } },
  ])('변환한 뒤 $label이 바뀌면 stale', ({ current }) => {
    expect(conversionStatus(convertZpl(SOURCE), current)).toBe('stale');
  });

  it('변환한 뒤 라벨 번호가 바뀌면 stale', () => {
    expect(conversionStatus(convertZpl(SOURCE), { ...SOURCE, index: 1 })).toBe('stale');
  });

  it('문제가 있는 변환이면 ZPL이 바뀌어도 blocked', () => {
    expect(conversionStatus(convertZpl(BROKEN), SOURCE)).toBe('blocked');
  });
});
