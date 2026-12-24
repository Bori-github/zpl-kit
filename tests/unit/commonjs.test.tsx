import { createRequire } from 'node:module';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import type * as ZplCore from '@zpl-kit/zpl-core';
import type * as ReactZpl from '@zpl-kit/react-zpl';

const requireCommonJs = createRequire(import.meta.url);

describe('CommonJS', () => {
  it('require로 불러오면 index.cjs 사용', () => {
    expect(requireCommonJs.resolve('@zpl-kit/zpl-core')).toMatch(/index\.cjs$/);
    expect(requireCommonJs.resolve('@zpl-kit/react-zpl')).toMatch(/index\.cjs$/);
  });

  it('require로 package.json을 불러오면 name 반환', () => {
    expect(requireCommonJs('@zpl-kit/zpl-core/package.json').name).toBe('@zpl-kit/zpl-core');
    expect(requireCommonJs('@zpl-kit/react-zpl/package.json').name).toBe('@zpl-kit/react-zpl');
  });

  it('renderLine: require로 불러와 ZPL 생성', () => {
    const { renderLine } = requireCommonJs('@zpl-kit/zpl-core') as typeof ZplCore;

    expect(renderLine({ length: 100, direction: 'horizontal' })).toBe('^FO0,0^GB100,1,1,B,0^FS');
  });

  it('ZplLabel.print: require로 불러와 ZPL 생성', () => {
    const { Text, ZplLabel } = requireCommonJs('@zpl-kit/react-zpl') as typeof ReactZpl;

    expect(
      ZplLabel.print(
        createElement(ZplLabel, { width: 100, height: 100 }, createElement(Text, null, 'A'))
      ).match(/\^FO.*\^FS/)?.[0]
    ).toBe('^FO0,0^AJN,30,30^FDA^FS');
  });
});
