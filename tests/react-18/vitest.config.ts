import { defineConfig } from 'vitest/config';
import { dependencies } from './package.json';

// tests/react의 테스트를 React 18로 실행
export default defineConfig({
  // tests/react의 테스트 파일과 react-zpl dist가 이 패키지의 React를 사용하도록 고정
  resolve: { dedupe: ['react', 'react-dom'] },
  test: {
    environment: 'node',
    dir: '../react',
    // reactVersion.test.tsx가 실제로 불러온 React와 비교하는 기대 메이저 버전
    env: { REACT_MAJOR: dependencies.react.split('.')[0].replace(/\D/g, '') },
  },
});
