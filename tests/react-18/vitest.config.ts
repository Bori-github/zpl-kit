import { createRequire } from 'node:module';
import { defineConfig } from 'vitest/config';

// tests/react-18에 설치된 React 버전
const { version } = createRequire(import.meta.url)('react/package.json') as { version: string };

// tests/react의 테스트를 React 18로 실행
export default defineConfig({
  // tests/react의 테스트 파일과 react-zpl dist가 tests/react-18의 React를 사용하도록 고정
  resolve: { dedupe: ['react', 'react-dom'] },
  test: {
    environment: 'node',
    dir: '../react',
    // reactVersion.test.tsx가 실제로 불러온 React와 비교하는 기대 메이저 버전
    env: { REACT_MAJOR: version.split('.')[0] },
  },
});
