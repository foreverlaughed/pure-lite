import { keymap } from '@codemirror/view';
import { Prec } from '@codemirror/state';
import type { KeyBinding } from '@codemirror/view';
import type { EditorView } from '@codemirror/view';

function toggleFormat(view: EditorView, marker: string): boolean {
  const { from, to } = view.state.selection.main;
  const selectedText = view.state.sliceDoc(from, to);

  if (selectedText.length === 0) {
    view.dispatch({
      changes: { from, insert: marker + marker },
      selection: { anchor: from + marker.length, head: from + marker.length },
    });
    return true;
  }

  if (marker === '*'
    ? selectedText.startsWith('*') && !selectedText.startsWith('**')
      && selectedText.endsWith('*') && !selectedText.endsWith('**')
    : selectedText.startsWith(marker) && selectedText.endsWith(marker)) {
    view.dispatch({
      changes: [
        { from: to - marker.length, to, insert: '' },
        { from, to: from + marker.length, insert: '' },
      ],
      selection: { anchor: from, head: to - marker.length * 2 },
    });
  } else {
    view.dispatch({
      changes: [
        { from, insert: marker },
        { from: to, insert: marker },
      ],
      selection: { anchor: from + marker.length, head: to + marker.length },
    });
  }
  return true;
}

function toggleBold(view: EditorView): boolean {
  return toggleFormat(view, '**');
}

function toggleItalic(view: EditorView): boolean {
  return toggleFormat(view, '*');
}

function handleLink(view: EditorView): boolean {
  const { from, to } = view.state.selection.main;
  const selected = view.state.sliceDoc(from, to);

  if (selected) {
    view.dispatch({
      changes: { from, to, insert: `[${selected}](url)` },
      selection: { anchor: from + selected.length + 3, head: from + selected.length + 3 + 3 },
    });
  } else {
    view.dispatch({
      changes: { from, insert: '[链接文字](url)' },
      selection: { anchor: from + 1, head: from + 5 },
    });
  }
  return true;
}

function handleCodeBlock(view: EditorView): boolean {
  const { from, to } = view.state.selection.main;
  const selected = view.state.sliceDoc(from, to);

  if (selected) {
    view.dispatch({
      changes: { from, to, insert: '```\n' + selected + '\n```' },
      selection: { anchor: from + 4 + selected.length, head: from + 4 + selected.length },
    });
  } else {
    view.dispatch({
      changes: { from, insert: '```\n\n```' },
      selection: { anchor: from + 4, head: from + 4 },
    });
  }
  return true;
}

function handleMath(view: EditorView): boolean {
  const { from, to } = view.state.selection.main;
  const selected = view.state.sliceDoc(from, to);

  if (selected) {
    view.dispatch({
      changes: { from, to, insert: '$$\n' + selected + '\n$$' },
      selection: { anchor: from + 3, head: from + 3 + selected.length },
    });
  } else {
    view.dispatch({
      changes: { from, insert: '$$\n\n$$' },
      selection: { anchor: from + 3, head: from + 3 },
    });
  }
  return true;
}

const bindings: KeyBinding[] = [
  { key: 'Mod-b', run: toggleBold },
  { key: 'Mod-i', run: toggleItalic },
  { key: 'Mod-k', run: handleLink },
  { key: 'Shift-Mod-k', run: handleCodeBlock },
  { key: 'Shift-Mod-m', run: handleMath },
];

export const wysiwygKeymap = Prec.high(keymap.of(bindings));

export const wysiwygBindings = bindings;
