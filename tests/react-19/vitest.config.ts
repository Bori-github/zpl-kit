import { createRequire } from 'node:module';
import { configDefaults, defineConfig } from 'vitest/config';

// tests/react-19에 설치된 React 버전
const { version } = createRequire(import.meta.url)('react/package.json') as { version: string };

// tests/react의 테스트를 React 19로 실행
export default defineConfig({
  // tests/react의 테스트 파일과 react-zpl dist가 tests/react-19의 React를 사용하도록 고정
  resolve: { dedupe: ['react', 'react-dom'] },
  test: {
    environment: 'node',
    dir: '../react',
    // require로 불러온 react-zpl은 apps/react-zpl의 React 18을 사용
    exclude: [...configDefaults.exclude, '**/commonjs.test.tsx'],
    // reactVersion.test.tsx가 실제로 불러온 React와 비교하는 기대 메이저 버전
    env: { REACT_MAJOR: version.split('.')[0] },
  },
});
