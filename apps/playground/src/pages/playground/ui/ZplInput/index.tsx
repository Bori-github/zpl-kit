import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { syntaxHighlighting } from '@codemirror/language';
import { EditorState } from '@codemirror/state';
import {
  EditorView,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  placeholder,
} from '@codemirror/view';
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { ZplWarning } from '../../model/types';
import { setWarningLines, warningLinesExtension } from './warning-lines';
import { zplHighlightStyle, zplLanguage } from './zpl-language';

interface ZplInputProps {
  zpl: string;
  onZplChange: (zpl: string) => void;
  warnings: ZplWarning[];
}

const editorTheme = EditorView.theme(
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
    '.cm-lineNumbers .cm-gutterElement': { minWidth: '36px', padding: '0 14px 0 0' },
    '.cm-line': { padding: '0' },
  },
  { dark: true }
);

export function ZplInput({ zpl, onZplChange, warnings }: ZplInputProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onZplChangeRef = useRef(onZplChange);
  const lastEmittedRef = useRef(zpl);
  useLayoutEffect(() => {
    onZplChangeRef.current = onZplChange;
  }, [onZplChange]);

  useEffect(() => {
    const parent = containerRef.current;
    if (!parent) return;
    const view = new EditorView({
      parent,
      state: EditorState.create({
        doc: lastEmittedRef.current,
        extensions: [
          warningLinesExtension,
          lineNumbers(),
          highlightActiveLine(),
          highlightActiveLineGutter(),
          drawSelection(),
          history(),
          keymap.of([{ key: 'Mod-Enter', run: () => true }, ...defaultKeymap, ...historyKeymap]),
          zplLanguage,
          syntaxHighlighting(zplHighlightStyle),
          placeholder('ZPL 코드를 입력하세요...'),
          EditorView.contentAttributes.of({ 'aria-label': 'ZPL 코드', 'data-testid': 'zpl-input' }),
          EditorView.updateListener.of((update) => {
            if (!update.docChanged) return;
            const doc = update.state.doc.toString();
            // zpl prop으로 교체한 내용은 다시 알리지 않음
            if (doc === lastEmittedRef.current) return;
            lastEmittedRef.current = doc;
            onZplChangeRef.current(doc);
          }),
          editorTheme,
        ],
      }),
    });
    viewRef.current = view;
    return () => view.destroy();
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || zpl === lastEmittedRef.current) return;
    lastEmittedRef.current = zpl;
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: zpl } });
  }, [zpl]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: setWarningLines.of([...new Set(warnings.map((w) => w.line))]),
    });
  }, [warnings]);

  return (
    <div className="relative min-h-64 flex-1">
      <div ref={containerRef} className="absolute inset-0" />
    </div>
  );
}
