import { version } from 'react';
import { describe, expect, it } from 'vitest';

describe('React', () => {
  it('실행 패키지에 설치한 메이저 버전 사용', () => {
    expect(version.split('.')[0]).toBe(process.env.REACT_MAJOR);
  });
});
