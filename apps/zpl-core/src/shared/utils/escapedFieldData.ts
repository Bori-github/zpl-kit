import { fieldData, fieldHexIndicator } from '../commands';
import { COMMAND_PREFIX_PATTERN } from '../constants';

/** `^FH` 적용 시 `_`가 16진수 표시자(hexadecimal indicator)로 해석되므로 `_`도 이스케이프 */
export function escapedFieldData(text: string): string {
  if (!COMMAND_PREFIX_PATTERN.test(text)) return fieldData(text);

  const hexText = text.replace(
    /[\^~_]/g,
    (char) => `_${char.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return fieldHexIndicator() + fieldData(hexText);
}
