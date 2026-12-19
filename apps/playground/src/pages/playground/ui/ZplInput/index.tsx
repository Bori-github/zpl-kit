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
import { useEffect, useRef } from 'react';
import { useLatestRef } from '@/shared/lib';
import type { ZplProblem } from '../../model/parse-zpl';
import { editorTheme } from '../editor-theme';
import { setWarningLines, warningLinesExtension } from './warning-lines';
import { zplHighlightStyle, zplLanguage } from './zpl-language';

interface ZplInputProps {
  zpl: string;
  onZplChange: (zpl: string) => void;
  problems: ZplProblem[];
}

export function ZplInput({ zpl, onZplChange, problems }: ZplInputProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onZplChangeRef = useLatestRef(onZplChange);
  const lastEmittedRef = useRef(zpl);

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
  }, [onZplChangeRef]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view || zpl === lastEmittedRef.current) return;
    lastEmittedRef.current = zpl;
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: zpl } });
  }, [zpl]);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: setWarningLines.of([...new Set(problems.map((p) => p.line))]),
    });
  }, [problems]);

  return (
    <div className="relative min-h-64 flex-1">
      <div ref={containerRef} className="absolute inset-0" />
    </div>
  );
}
