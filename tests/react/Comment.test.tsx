import { describe, expect, it } from 'vitest';
import { Comment } from '@zpl-kit/react-zpl';

describe('Comment', () => {
  describe('displayName', () => {
    it('Comment로 설정됨', () => {
      expect(Comment.displayName).toBe('Comment');
    });
  });
});
