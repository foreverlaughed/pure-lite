// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { EditorView } from '@codemirror/view';
import { EditorState, EditorSelection } from '@codemirror/state';
import { markdown } from '@codemirror/lang-markdown';
import { wysiwygPlugin } from './wysiwyg';
import { snapToVisible, sourceToRender, cursorSync } from './CursorSync';
import type { HiddenRange, WysiwygPluginState } from './CursorSync';

function r(from: number, to: number): HiddenRange {
  return { from, to };
}

describe('snapToVisible', () => {
  it('returns same position when not inside any hidden range', () => {
    const ranges = [r(0, 2), r(10, 13)];
    expect(snapToVisible(5, ranges)).toBe(5);
    expect(snapToVisible(15, ranges)).toBe(15);
  });

  it('snaps to start when closer to start of hidden range', () => {
    expect(snapToVisible(1, [r(0, 4)])).toBe(0);
    expect(snapToVisible(1, [r(0, 3)])).toBe(0);
  });

  it('snaps to end when closer to end of hidden range', () => {
    expect(snapToVisible(3, [r(0, 4)])).toBe(4);
    expect(snapToVisible(2, [r(0, 3)])).toBe(3);
  });

  it('snaps to start when exactly at midpoint', () => {
    expect(snapToVisible(2, [r(0, 4)])).toBe(0);
  });

  it('handles multiple hidden ranges', () => {
    const ranges = [r(0, 2), r(10, 13)];
    expect(snapToVisible(1, ranges)).toBe(0);
    expect(snapToVisible(11, ranges)).toBe(10);
    expect(snapToVisible(5, ranges)).toBe(5);
  });

  it('handles position at hidden range boundary', () => {
    const ranges = [r(0, 3)];
    expect(snapToVisible(0, ranges)).toBe(0);
    expect(snapToVisible(3, ranges)).toBe(3);
    expect(snapToVisible(2, ranges)).toBe(3);
  });

  it('handles empty hidden ranges', () => {
    expect(snapToVisible(5, [])).toBe(5);
  });

  it('snaps position directly at hidden range start boundary', () => {
    expect(snapToVisible(0, [r(0, 3)])).toBe(0);
    expect(snapToVisible(3, [r(0, 3)])).toBe(3);
    expect(snapToVisible(0, [r(0, 0)])).toBe(0);
  });
});

describe('sourceToRender', () => {
  it('returns same position when no hidden ranges before pos', () => {
    expect(sourceToRender(5, [r(10, 13)])).toBe(5);
    expect(sourceToRender(0, [r(0, 2)])).toBe(0);
  });

  it('subtracts lengths of hidden ranges entirely before pos', () => {
    const ranges = [r(0, 2), r(5, 8)];
    expect(sourceToRender(10, ranges)).toBe(5);
  });

  it('does not subtract hidden range that starts before but ends after pos', () => {
    const ranges = [r(0, 5)];
    expect(sourceToRender(3, ranges)).toBe(3);
  });

  it('handles multiple hidden ranges', () => {
    const ranges = [r(0, 2), r(5, 8)];
    expect(sourceToRender(5, ranges)).toBe(3);
    expect(sourceToRender(10, ranges)).toBe(5);
    expect(sourceToRender(2, ranges)).toBe(0);
    expect(sourceToRender(4, ranges)).toBe(2);
  });

  it('handles empty hidden ranges', () => {
    expect(sourceToRender(10, [])).toBe(10);
  });

  it('returns correct render position when pos is inside a hidden range', () => {
    const ranges = [r(2, 5)];
    expect(sourceToRender(3, ranges)).toBe(3);
    expect(sourceToRender(4, ranges)).toBe(4);
  });

  it('returns correct render position for position at exact boundary', () => {
    const ranges = [r(0, 2), r(5, 8)];
    expect(sourceToRender(2, ranges)).toBe(0);
    expect(sourceToRender(5, ranges)).toBe(3);
  });
});

describe('cursorSync ViewPlugin integration', () => {
  let view: EditorView;

  beforeEach(() => {
    view = new EditorView({
      state: EditorState.create({
        doc: '# Hello\n\n**bold**\n\n- item\n',
        extensions: [markdown(), wysiwygPlugin, cursorSync()],
      }),
      parent: document.body,
    });
  });

  afterEach(() => {
    view.destroy();
  });

  it('collects hidden ranges from wysiwygPlugin decorations', () => {
    const inst = view.plugin(wysiwygPlugin) as WysiwygPluginState | null;
    expect(inst).not.toBeNull();
    const ranges: HiddenRange[] = [];
    inst!.decorations.between(0, view.state.doc.length, (from, to) => {
      ranges.push({ from, to });
    });
    expect(ranges.length).toBeGreaterThan(0);
  });

  it('snaps selection away from hidden markdown syntax', async () => {
    view.dispatch({
      selection: EditorSelection.create([EditorSelection.cursor(1)]),
    });
    await new Promise((r) => setTimeout(r, 0));
    const head = view.state.selection.main.head;
    expect(head).not.toBe(1);
  });

  it('selection is stable after snapping (no infinite loop)', () => {
    view.dispatch({
      selection: EditorSelection.create([EditorSelection.cursor(1)]),
    });
    const first = view.state.selection.main.head;
    view.dispatch({
      selection: EditorSelection.create([EditorSelection.cursor(first)]),
    });
    const second = view.state.selection.main.head;
    expect(second).toBe(first);
  });
});
