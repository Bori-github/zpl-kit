import { defineCommand } from '../shared/commands/base';
import { ORIENTATION } from '../shared/constants';
import type { ObjectValues } from '../shared/types';
import { DEFAULT_KOREAN_FONT_NAME, UTF8_ENCODING } from './constants';

export const startFormat = defineCommand(() => '^XA');

export const endFormat = defineCommand(() => '^XZ');

export const printWidth = defineCommand((width: number) => `^PW${width}`);

export const labelLength = defineCommand((height: number) => `^LL${height}`);

interface LabelHomeParams {
  offsetX: number;
  offsetY: number;
}

export const labelHome = defineCommand<LabelHomeParams>(
  ({ offsetX, offsetY }) => `^LH${offsetX},${offsetY}`
);

interface FieldOrientationParams {
  orientation?: ObjectValues<typeof ORIENTATION>;
}

export const fieldOrientation = defineCommand<FieldOrientationParams>(
  ({ orientation = ORIENTATION.NO_ROTATION }) => `^FW${orientation}`
);

interface ChangeDefaultFontParams {
  fontName?: string; // A-Z, 0-9
  height: number;
  width: number;
}

export const changeDefaultFont = defineCommand<ChangeDefaultFontParams>(
  ({ fontName = DEFAULT_KOREAN_FONT_NAME, height, width }) => `^CF${fontName},${height},${width}`
);

type ChangeInternationalEncodingParams = string[] | undefined;

export const changeInternationalEncoding = defineCommand<ChangeInternationalEncodingParams>(
  (characterSets = [UTF8_ENCODING]) => {
    const joinedCharacterSets = characterSets.join(',');

    return `^CI${joinedCharacterSets}`;
  }
);
