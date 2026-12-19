import { javascript } from '@codemirror/lang-javascript';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { EditorState } from '@codemirror/state';
import { EditorView, lineNumbers } from '@codemirror/view';
import { tags } from '@lezer/highlight';
import { useEffect, useRef } from 'react';
import { useLatestRef } from '@/shared/lib';
import { editorTheme } from '../editor-theme';

interface CodeViewProps {
  code: string;
  label: string;
}

// editable(false)로 포커스 불가. 키보드 스크롤용 tabindex와 포커스 표시 추가
const keyboardFocusTheme = EditorView.theme({
  '.cm-content:focus-visible': {
    outline: '2px solid var(--color-lime-400)',
    outlineOffset: '-2px',
  },
});

const codeHighlightStyle = HighlightStyle.define([
  { tag: [tags.keyword, tags.bool], color: 'var(--color-blue-300)' },
  { tag: tags.string, color: 'var(--color-green-300)' },
  { tag: tags.number, color: 'var(--color-amber-300)' },
  { tag: tags.comment, color: 'var(--color-gray-500)' },
  { tag: tags.typeName, color: 'var(--color-lime-400)' },
]);

export function CodeView({ code, label }: CodeViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const codeRef = useLatestRef(code);

  useEffect(() => {
    const parent = containerRef.current;
    if (!parent) return;
    const view = new EditorView({
      parent,
      state: EditorState.create({
        doc: codeRef.current,
        extensions: [
          lineNumbers(),
          EditorState.readOnly.of(true),
          EditorView.editable.of(false),
          javascript({ jsx: true, typescript: true }),
          syntaxHighlighting(codeHighlightStyle),
          EditorView.contentAttributes.of({ 'aria-label': label, tabindex: '0' }),
          editorTheme,
          keyboardFocusTheme,
        ],
      }),
    });
    viewRef.current = view;
    return () => view.destroy();
  }, [label, codeRef]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || view.state.doc.toString() === code) return;
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: code } });
  }, [code]);

  return <div ref={containerRef} className="min-h-0 flex-1 overflow-hidden" />;
}
