import { registerToNode } from '../../shared/toNode';
import { toText } from '../../shared/toText';
import type { TextProps } from './types';

export const Text = ({ children }: TextProps) => {
  return <span>{children}</span>;
};

Text.displayName = 'Text';

registerToNode(Text, ({ children, ...rest }) => ({
  type: 'text',
  props: { text: toText(Text.displayName, children), ...rest },
}));
