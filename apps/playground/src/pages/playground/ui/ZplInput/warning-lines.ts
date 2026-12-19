import { RangeSet, StateEffect, StateField } from '@codemirror/state';
import { Decoration, EditorView, GutterMarker, gutter, gutterLineClass } from '@codemirror/view';

export type LineTone = 'error' | 'warn';

export const setWarningLines = StateEffect.define<{ line: number; tone: LineTone }[]>();

const warningLineStarts = StateField.define<{ from: number; tone: LineTone }[]>({
  create: () => [],
  update(starts, tr) {
    for (const effect of tr.effects) {
      if (!effect.is(setWarningLines)) continue;
      const { doc } = tr.state;
      return effect.value
        .filter(({ line }) => line <= doc.lines)
        .map(({ line, tone }) => ({ from: doc.line(line).from, tone }));
    }
    return tr.docChanged ? [] : starts;
  },
});

const LINE_CLASS = { warn: 'cm-warning-line', error: 'cm-error-line' } as const;

class WarningDot extends GutterMarker {
  constructor(private readonly dotClass: string) {
    super();
  }

  toDOM() {
    const dot = document.createElement('span');
    dot.className = this.dotClass;
    return dot;
  }
}

class WarningLineClass extends GutterMarker {
  constructor(readonly elementClass: string) {
    super();
  }
}

const warningDots = {
  warn: new WarningDot('cm-warning-dot'),
  error: new WarningDot('cm-warning-dot cm-error-dot'),
};
const warningLineClasses = {
  warn: new WarningLineClass(LINE_CLASS.warn),
  error: new WarningLineClass(LINE_CLASS.error),
};
const warningLineDecorations = {
  warn: Decoration.line({ class: LINE_CLASS.warn }),
  error: Decoration.line({ class: LINE_CLASS.error }),
};

// RangeSet.of는 정렬된 목록만 받음. 줄 번호가 섞여 들어오므로 정렬 옵션(true) 사용
export const warningLinesExtension = [
  warningLineStarts,
  EditorView.decorations.from(warningLineStarts, (starts) =>
    RangeSet.of(
      starts.map(({ from, tone }) => warningLineDecorations[tone].range(from)),
      true
    )
  ),
  gutterLineClass.from(warningLineStarts, (starts) =>
    RangeSet.of(
      starts.map(({ from, tone }) => warningLineClasses[tone].range(from)),
      true
    )
  ),
  gutter({
    class: 'cm-warning-gutter',
    markers: (view) =>
      RangeSet.of(
        view.state.field(warningLineStarts).map(({ from, tone }) => warningDots[tone].range(from)),
        true
      ),
  }),
];
