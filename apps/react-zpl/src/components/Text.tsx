import { PropsWithChildren } from 'react';

import { ORIENTATION } from '@zpl-kit/zpl-core';
import { ObjectValues } from '../types';
import { ZPL_NODE_TYPE } from '../utils';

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
Text[ZPL_NODE_TYPE] = 'text';
