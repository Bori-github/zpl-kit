import type { ORIENTATION } from '../../shared/constants';
import type { ObjectValues } from '../../shared/types';
import type { ALIGN } from './constants';

interface TextBaseCoreProps {
  text: string;
  fieldOriginX?: number;
  fieldOriginY?: number;
  fieldOrientation?: ObjectValues<typeof ORIENTATION>;
  fieldReverse?: boolean;
}

interface TextFontInheritCoreProps extends TextBaseCoreProps {
  fontInherit?: true;
  fontName?: never;
  fontWidth?: never;
  fontHeight?: never;
}

interface TextFontOwnCoreProps extends TextBaseCoreProps {
  fontInherit: false;
  fontName: string;
  fontWidth: number;
  fontHeight: number;
}

export type TextCoreProps = TextFontInheritCoreProps | TextFontOwnCoreProps;

export type FieldBlockCoreProps = TextCoreProps & {
  blockWidth: number;
  maxLine: number;
  lineSpacing?: number;
  align?: ObjectValues<typeof ALIGN>;
  indent?: number;
};
