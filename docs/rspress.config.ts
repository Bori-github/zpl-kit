import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from '@rspress/core';
import { liveDemoPluginRspress } from '@live-demo/rspress';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: 'docs',
  globalStyles: path.join(__dirname, 'styles/index.css'),
  base: '/zpl-kit/',
  title: '@zpl-kit',
  description: '@zpl-kit Documentation',
  ssg: false, // LiveDemo + @zpl-kit/react-zpl SSG 시 'react' 모듈 resolve 실패. CSR 사용.
  logo: '/logo.svg',
  logoText: '@zpl-kit',
  head: [
    // 기본 메타
    ['meta', { name: 'keywords', content: 'ZPL, Zebra, label, react, typescript, zpl-kit' }],
    ['meta', { name: 'author', content: 'zpl-kit contributors' }],
    // OpenGraph
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: '@zpl-kit' }],
    ['meta', { property: 'og:title', content: '@zpl-kit — ZPL generation for JavaScript.' }],
    [
      'meta',
      {
        property: 'og:description',
        content: 'A simple, composable way to build printer-ready labels with Node.js and React.',
      },
    ],
    ['meta', { property: 'og:url', content: 'https://bori-github.github.io/zpl-kit/' }],
    // Twitter Card
    ['meta', { name: 'twitter:card', content: 'summary' }],
    ['meta', { name: 'twitter:title', content: '@zpl-kit — ZPL generation for JavaScript.' }],
    [
      'meta',
      {
        name: 'twitter:description',
        content: 'A simple, composable way to build printer-ready labels with Node.js and React.',
      },
    ],
  ],
  themeConfig: {
    socialLinks: [
      { icon: 'github', mode: 'link', content: 'https://github.com/Bori-github/zpl-kit' },
    ],
  },
  plugins: [
    liveDemoPluginRspress({
      includeModules: ['@zpl-kit/react-zpl', '@zpl-kit/zpl-core'],
    }),
  ],
  builderConfig: {
    // head 설정은 빌드에만 적용되므로 개발 서버에도 적용되는 html.tags 사용
    html: {
      tags: [
        // 어두운 테마 고정. Rspress 테마 스크립트(저장된 설정 적용)보다 뒤, live-demo 외부 스크립트보다 앞에 실행되어야 함
        {
          tag: 'script',
          append: false,
          children:
            "window.RSPRESS_THEME='dark';document.documentElement.classList.add('dark','rp-dark');document.documentElement.style.colorScheme='dark'",
        },
        { tag: 'link', attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' } },
        {
          tag: 'link',
          attrs: { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: true },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;700&family=IBM+Plex+Sans+KR:wght@400;500;600;700&display=swap',
          },
        },
      ],
    },
    resolve: {
      alias: {
        '@zpl-kit/react-zpl': path.resolve(__dirname, '../apps/react-zpl/src/index.ts'),
        '@zpl-kit/zpl-core': path.resolve(__dirname, '../apps/zpl-core/src/index.ts'),
      },
    },
  },
});
