import { RangeSet, StateEffect, StateField } from '@codemirror/state';
import { Decoration, EditorView, GutterMarker, gutter, gutterLineClass } from '@codemirror/view';

export const setWarningLines = StateEffect.define<number[]>();

const warningLineStarts = StateField.define<number[]>({
  create: () => [],
  update(starts, tr) {
    for (const effect of tr.effects) {
      if (!effect.is(setWarningLines)) continue;
      const { doc } = tr.state;
      return effect.value.filter((n) => n <= doc.lines).map((n) => doc.line(n).from);
    }
    return tr.docChanged ? [] : starts;
  },
});

class WarningDot extends GutterMarker {
  toDOM() {
    const dot = document.createElement('span');
    dot.className = 'cm-warning-dot';
    return dot;
  }
}

class WarningLineClass extends GutterMarker {
  elementClass = 'cm-warning-line';
}

const warningDot = new WarningDot();
const warningLineClass = new WarningLineClass();
const warningLineDecoration = Decoration.line({ class: 'cm-warning-line' });

export const warningLinesExtension = [
  warningLineStarts,
  EditorView.decorations.from(warningLineStarts, (starts) =>
    RangeSet.of(starts.map((from) => warningLineDecoration.range(from)))
  ),
  gutterLineClass.from(warningLineStarts, (starts) =>
    RangeSet.of(starts.map((from) => warningLineClass.range(from)))
  ),
  gutter({
    class: 'cm-warning-gutter',
    markers: (view) =>
      RangeSet.of(view.state.field(warningLineStarts).map((from) => warningDot.range(from))),
  }),
];
