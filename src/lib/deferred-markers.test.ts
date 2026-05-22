import { describe, it, expect, afterEach } from 'vitest';
import { EditorView } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { markdown } from '@codemirror/lang-markdown';
import { wysiwygPlugin, wysiwygTheme, hiddenMarker } from './wysiwyg';
import type { DecorationSet } from '@codemirror/view';

function collectHiddenRanges(view: EditorView): Array<{ from: number; to: number; text: string }> {
  const ranges: Array<{ from: number; to: number; text: string }> = [];
  const inst = view.plugin(wysiwygPlugin) as { decorations: DecorationSet } | undefined;
  if (!inst) return ranges;
  inst.decorations.between(0, view.state.doc.length, (from, to, value) => {
    if (value === hiddenMarker) {
      ranges.push({ from, to, text: view.state.sliceDoc(from, to) });
    }
  });
  ranges.sort((a, b) => a.from - b.from);
  return ranges;
}

function createWysiwygView(doc: string): EditorView {
  return new EditorView({
    state: EditorState.create({
      doc,
      extensions: [markdown(), wysiwygPlugin, wysiwygTheme()],
    }),
    parent: document.body,
  });
}

const views: EditorView[] = [];

afterEach(() => {
  for (const v of views) v.destroy();
  views.length = 0;
});

describe('deferred marker hiding - headings', () => {
  it('does NOT hide # when typed alone (incomplete)', () => {
    const view = createWysiwygView('#');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.length).toBe(0);
  });

  it('does NOT hide "# " when typed without content (incomplete)', () => {
    const view = createWysiwygView('# ');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => r.text === '# ')).toBe(false);
  });

  it('HIDES "# " when heading has content (complete)', () => {
    const view = createWysiwygView('# Hello');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => r.text === '# ')).toBe(true);
  });

  it('HIDES "## " for h2 with content', () => {
    const view = createWysiwygView('## World');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => r.text === '## ')).toBe(true);
  });
});

describe('deferred marker hiding - bold', () => {
  it('does NOT hide ** when not closed (incomplete)', () => {
    const view = createWysiwygView('**bold');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => r.text === '**')).toBe(false);
  });

  it('HIDES ** when closed (complete)', () => {
    const view = createWysiwygView('**bold**');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => r.text === '**')).toBe(true);
  });
});

describe('deferred marker hiding - inline code', () => {
  it('does NOT hide backtick when not closed (incomplete)', () => {
    const view = createWysiwygView('`code');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.length).toBe(0);
  });

  it('HIDES backticks when closed (complete)', () => {
    const view = createWysiwygView('`code`');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.length).toBeGreaterThan(0);
  });
});

describe('deferred marker hiding - blockquote', () => {
  it('does NOT hide > when alone (incomplete)', () => {
    const view = createWysiwygView('>');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.length).toBe(0);
  });

  it('HIDES > when followed by content (complete)', () => {
    const view = createWysiwygView('> quote');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => r.text === '> ')).toBe(true);
  });
});

describe('deferred marker hiding - list', () => {
  it('does NOT hide - when alone (incomplete)', () => {
    const view = createWysiwygView('-');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.length).toBe(0);
  });

  it('HIDES - when followed by content (complete)', () => {
    const view = createWysiwygView('- item');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => r.text === '- ')).toBe(true);
  });
});

describe('deferred marker hiding - horizontal rule', () => {
  it('HIDES --- when complete', () => {
    const view = createWysiwygView('---');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    const totalDecorations = countAllDecorations(view);
    expect(totalDecorations).toBeGreaterThan(0);
  });
});

function countAllDecorations(view: EditorView): number {
  let count = 0;
  const inst = view.plugin(wysiwygPlugin) as { decorations: DecorationSet } | undefined;
  if (!inst) return 0;
  inst.decorations.between(0, view.state.doc.length, () => { count++; });
  return count;
}
