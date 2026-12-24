import { defineConfig } from 'vitest/config';

// tests/react의 테스트를 React 18로 실행
export default defineConfig({
  // tests/react의 테스트 파일과 react-zpl dist가 이 패키지의 React를 사용하도록 고정
  resolve: { dedupe: ['react', 'react-dom'] },
  test: {
    environment: 'node',
    dir: '../react',
  },
});
