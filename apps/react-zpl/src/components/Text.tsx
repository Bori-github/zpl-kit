import { PropsWithChildren } from 'react';

import { ORIENTATION, type ChildLabelNode } from '@zpl-kit/zpl-core';
import { ObjectValues } from '../types';
import { toText, ZPL_TO_NODE } from '../utils';

interface BaseTextProps extends PropsWithChildren {
  fieldOriginX?: number;
  fieldOriginY?: number;
  fieldOrientation?: ObjectValues<typeof ORIENTATION>;
}

interface TextFontInheritProps extends BaseTextProps {
  fontInherit?: true;
  fontName?: never;
  fontWidth?: never;
  fontHeight?: never;
}

interface TextNotFontInheritProps extends BaseTextProps {
  fontInherit: false;
  fontName: string;
  fontWidth: number;
  fontHeight: number;
}

export type TextProps = TextFontInheritProps | TextNotFontInheritProps;

export const Text = ({ children }: TextProps) => {
  return <span>{children}</span>;
};

Text.displayName = 'Text';

const toNode = ({ children, ...rest }: TextProps): ChildLabelNode => ({
  type: 'text',
  props: { text: toText('Text', children), ...rest },
});
Text[ZPL_TO_NODE] = toNode;
