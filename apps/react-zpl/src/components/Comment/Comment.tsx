import type { ReactElement } from 'react';
import { registerToNode } from '../../shared/toNode';
import { toText } from '../../shared/toText';
import type { CommentProps } from './types';

export const Comment = ({ children }: CommentProps): ReactElement => <span>{children}</span>;

Comment.displayName = 'Comment';

registerToNode(Comment, ({ children, ...rest }) => ({
  type: 'comment',
  props: { text: toText(Comment.displayName, children), ...rest },
}));
