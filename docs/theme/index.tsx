import { useState } from 'react';
import { normalizeImagePath } from '@rspress/core/runtime';
import {
  Layout as BasicLayout,
  CodeBlockRuntime,
  Link,
  PackageManagerTabs,
} from '@rspress/core/theme-original';

const EXAMPLES = [
  {
    pkg: '@zpl-kit/react-zpl',
    file: 'label.tsx',
    lang: 'tsx',
    code: `import {
  ZplLabel,
  FieldBlock,
  Code128,
} from '@zpl-kit/react-zpl';

const zpl = ZplLabel.print(
  <ZplLabel width={400} height={200}>
    <FieldBlock
      fieldOriginX={0}
      fieldOriginY={20}
      blockWidth={400}
      maxLine={1}
      align="C"
    >
      Hello ZPL
    </FieldBlock>
    <Code128 fieldOriginX={77} fieldOriginY={70} height={80}>
      ZPL-0001
    </Code128>
  </ZplLabel>
);`,
  },
  {
    pkg: '@zpl-kit/zpl-core',
    file: 'label.ts',
    lang: 'ts',
    code: `import { renderLabel } from '@zpl-kit/zpl-core';

const zpl = renderLabel({
  type: 'label',
  props: { width: 400, height: 200 },
  children: [
    {
      type: 'fieldBlock',
      props: {
        text: 'Hello ZPL',
        fieldOriginX: 0,
        fieldOriginY: 20,
        blockWidth: 400,
        maxLine: 1,
        align: 'C',
      },
    },
    {
      type: 'code128',
      props: {
        text: 'ZPL-0001',
        fieldOriginX: 77,
        fieldOriginY: 70,
        height: 80,
      },
    },
  ],
});`,
  },
];

// 두 예제의 실행 결과. 바코드 X 77 = (라벨 폭 400 - 바코드 폭 246) / 2
const EXAMPLE_OUTPUT =
  '^XA^PW400^LL200^FWN^LH0,0^CI28^CFJ,30,30^FO0,20^AJN,30,30^FB400,1,0,C,0^FDHello ZPL\\&^FS^FO77,70^BY2^BCN,80,Y,N,N,N^FDZPL-0001^FS^XZ';

export function InstallTabs({ pkg }: { pkg: string }) {
  return (
    <PackageManagerTabs
      command={{
        npm: `npm install ${pkg}`,
        yarn: `yarn add ${pkg}`,
        pnpm: `pnpm add ${pkg}`,
      }}
    />
  );
}

function HomeExample() {
  const [active, setActive] = useState(0);
  const { pkg, file, lang, code } = EXAMPLES[active];

  return (
    <section className="home-example">
      <div className="home-example__switch" role="group" aria-label="예제 패키지">
        {EXAMPLES.map((example, index) => (
          <button
            key={example.pkg}
            type="button"
            aria-pressed={index === active}
            onClick={() => setActive(index)}
          >
            {example.pkg}
          </button>
        ))}
      </div>
      <InstallTabs pkg={pkg} />
      <div className="home-example__code">
        <CodeBlockRuntime key={pkg} lang={lang} title={file} code={code} />
        <div className="home-example__output">
          <CodeBlockRuntime lang="text" title="ZPL" code={EXAMPLE_OUTPUT} wrapCode />
          <img
            className="home-example__preview"
            src={normalizeImagePath('/example-label.png')}
            alt="Hello ZPL 텍스트와 ZPL-0001 Code128 바코드가 인쇄된 라벨"
            width={400}
            height={200}
          />
        </div>
      </div>
    </section>
  );
}

// 기본 NavTitle은 로고 alt가 "logo"로 고정되어 직접 구성.
// 마크업과 클래스 이름은 @rspress/core 2.0.5 NavTitle 기준. 버전 업데이트 시 확인 필요
const navTitle = (
  <div className="rp-nav__title">
    <Link href="/" className="rp-nav__title__link">
      <div className="rp-nav__title__logo">
        <img
          className="rp-nav__title__logo-image"
          src={normalizeImagePath('/logo.svg')}
          alt="@zpl-kit"
          width={102}
          height={22}
        />
      </div>
    </Link>
  </div>
);

const Layout = () => <BasicLayout navTitle={navTitle} afterFeatures={<HomeExample />} />;

export { Layout };
export * from '@rspress/core/theme-original';
