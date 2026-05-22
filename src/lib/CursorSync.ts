import { EditorView, ViewPlugin, ViewUpdate } from '@codemirror/view';
import type { DecorationSet } from '@codemirror/view';
import { EditorSelection } from '@codemirror/state';
import { wysiwygPlugin, hiddenMarker } from './wysiwyg';

export interface HiddenRange {
  from: number;
  to: number;
}

export interface WysiwygPluginState {
  decorations: DecorationSet;
}

function collectHiddenRanges(view: EditorView): HiddenRange[] {
  const ranges: HiddenRange[] = [];
  const inst = view.plugin(wysiwygPlugin) as WysiwygPluginState | undefined;
  if (!inst) return ranges;
  inst.decorations.between(0, view.state.doc.length, (from, to, value) => {
    if (value === hiddenMarker) ranges.push({ from, to });
  });
  ranges.sort((a, b) => a.from - b.from);
  return ranges;
}

export function snapToVisible(pos: number, hiddenRanges: HiddenRange[]): number {
  let snapped = pos;
  for (const r of hiddenRanges) {
    if (snapped > r.from && snapped < r.to) {
      const mid = (r.from + r.to) / 2;
      snapped = snapped <= mid ? r.from : r.to;
    }
  }
  return snapped;
}

// Precondition: `pos` is never inside a hidden range (snapToVisible already
// snaps to boundaries), so ranges covering pos are not subtracted.
export function sourceToRender(pos: number, hiddenRanges: HiddenRange[]): number {
  let offset = 0;
  for (const r of hiddenRanges) {
    if (r.to <= pos) offset += r.to - r.from;
  }
  return pos - offset;
}

export function cursorSync() {
  return ViewPlugin.fromClass(
    class {
      private hiddenRanges: HiddenRange[] = [];
      private applying = false;

      constructor(view: EditorView) {
        this.hiddenRanges = collectHiddenRanges(view);
      }

      update(update: ViewUpdate) {
        // Only re-collect hidden ranges when the document content or viewport
        // changes — selection changes don't affect the set of hidden ranges.
        if (update.docChanged || update.viewportChanged) {
          this.hiddenRanges = collectHiddenRanges(update.view);
        }
        if (update.selectionSet && !this.applying) {
          const sel = update.view.state.selection;
          const { hiddenRanges } = this;
          let changed = false;
          const newRanges = sel.ranges.map((r) => {
            const nh = snapToVisible(r.head, hiddenRanges);
            const na = snapToVisible(r.anchor, hiddenRanges);
            if (nh !== r.head || na !== r.anchor) changed = true;
            return EditorSelection.range(na, nh);
          });
          if (changed) {
            this.applying = true;
            queueMicrotask(() => {
              update.view.dispatch({
                selection: EditorSelection.create(newRanges, sel.mainIndex),
                scrollIntoView: true,
              });
              this.applying = false;
            });
          }
        }
      }
    }
  );
}
