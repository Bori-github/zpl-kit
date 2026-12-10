import { HighlightStyle, StreamLanguage } from '@codemirror/language';
import { tags } from '@lezer/highlight';

interface ZplState {
  mode: 'string' | 'number' | null;
}

export const zplLanguage = StreamLanguage.define<ZplState>({
  startState: () => ({ mode: null }),
  token(stream, state) {
    if (stream.match(/^[\^~](FD|FV)/i)) {
      state.mode = 'string';
      return 'keyword';
    }
    if (stream.match(/^[\^~][A-Z0-9@]{1,2}/i)) {
      state.mode = 'number';
      return 'keyword';
    }
    if (state.mode && stream.match(/^[^^~]+/)) return state.mode;
    stream.next();
    return null;
  },
});

export const zplHighlightStyle = HighlightStyle.define([
  { tag: tags.keyword, color: 'var(--color-lime-400)' },
  { tag: tags.number, color: 'var(--color-blue-300)' },
  { tag: tags.string, color: 'var(--color-green-300)' },
]);
