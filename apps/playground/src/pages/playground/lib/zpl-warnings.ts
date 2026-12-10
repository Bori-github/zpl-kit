import type { ZplWarning } from '../model/types';

const FIELDS_PER_WARNING = 5;
const NEWLINE = 0x0a;

export function parseZplWarnings(
  header: string | null | undefined,
  bytes: Uint8Array
): ZplWarning[] {
  if (!header) return [];
  const fields = header.split('|');
  const entries: { start: number; command: string; message: string }[] = [];

  for (let i = 0; i + FIELDS_PER_WARNING <= fields.length; i += FIELDS_PER_WARNING) {
    const start = Number(fields[i]);
    if (!Number.isInteger(start)) continue;
    entries.push({ start, command: fields[i + 2], message: fields[i + 4] });
  }
  entries.sort((a, b) => a.start - b.start);

  let byte = 0;
  let line = 1;
  return entries.map(({ start, command, message }) => {
    for (; byte < start; byte++) if (bytes[byte] === NEWLINE) line++;
    return { byteOffset: start, line, command, message };
  });
}
