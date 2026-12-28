import { COMMAND_PREFIX_PATTERN } from '../../shared/constants';
import { comment } from './commands';
import type { CommentCoreProps } from './types';

export function renderComment(props: CommentCoreProps): string {
  const { text } = props;

  if (typeof text !== 'string' || COMMAND_PREFIX_PATTERN.test(text)) {
    throw new Error(
      `renderComment: text는 ^, ~를 포함하지 않는 문자열이어야 합니다. (text=${String(text)})`
    );
  }
  if (text.length === 0) {
    throw new Error('renderComment: text는 빈 문자열일 수 없습니다.');
  }

  return comment(text);
}
