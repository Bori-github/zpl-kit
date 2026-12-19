import { EditorView } from '@codemirror/view';

export const editorTheme = EditorView.theme(
  {
    '&': {
      height: '100%',
      backgroundColor: 'var(--color-gray-900)',
      color: 'var(--color-gray-200)',
    },
    '&.cm-focused': { outline: 'none' },
    '.cm-scroller': { fontFamily: 'var(--font-mono)', fontSize: '14px', lineHeight: '22px' },
    '.cm-content': { padding: '12px 0', caretColor: 'var(--color-gray-200)' },
    '.cm-gutters': {
      backgroundColor: 'var(--color-gray-900)',
      color: 'var(--color-gray-600)',
      border: 'none',
    },
    '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'rgb(255 255 255 / 0.04)' },
    '.cm-placeholder': { color: 'var(--color-gray-500)' },
    '.cm-warning-line': {
      backgroundColor: 'color-mix(in srgb, var(--color-amber-400) 10%, transparent)',
    },
    '.cm-gutterElement.cm-warning-line': { color: 'var(--color-amber-400)' },
    '.cm-warning-gutter': { width: '16px' },
    '.cm-warning-gutter .cm-gutterElement': {
      display: 'flex',
      alignItems: 'center',
      paddingLeft: '8px',
    },
    '.cm-warning-dot': {
      width: '6px',
      height: '6px',
      borderRadius: '50%',
      backgroundColor: 'var(--color-amber-400)',
    },
    '.cm-error-line': {
      backgroundColor: 'color-mix(in srgb, var(--color-red-500) 12%, transparent)',
    },
    '.cm-gutterElement.cm-error-line': { color: 'var(--color-red-500)' },
    '.cm-error-dot': { backgroundColor: 'var(--color-red-500)' },
    '.cm-lineNumbers .cm-gutterElement': { minWidth: '36px', padding: '0 14px 0 0' },
    '.cm-line': { padding: '0' },
  },
  { dark: true }
);
