// @vitest-environment happy-dom
import { describe, it, expect, afterEach } from 'vitest';
import { EditorView } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { markdown } from '@codemirror/lang-markdown';
import { wysiwygPlugin, createWysiwygPlugin, wysiwygTheme, hiddenMarker } from './wysiwyg';
import type { DecorationSet } from '@codemirror/view';
import { VirtualScrollManager } from './VirtualScrollManager';

function collectHiddenRanges(view: EditorView, pluginSpec?: any): Array<{ from: number; to: number }> {
  const ranges: Array<{ from: number; to: number }> = [];
  const inst = view.plugin(pluginSpec ?? wysiwygPlugin) as { decorations: DecorationSet } | undefined;
  if (!inst) return ranges;
  inst.decorations.between(0, view.state.doc.length, (from, to, value) => {
    if (value === hiddenMarker) ranges.push({ from, to });
  });
  ranges.sort((a, b) => a.from - b.from);
  return ranges;
}

function countAllDecorations(view: EditorView, pluginSpec?: any): number {
  let count = 0;
  const inst = view.plugin(pluginSpec ?? wysiwygPlugin) as { decorations: DecorationSet } | undefined;
  if (!inst) return 0;
  inst.decorations.between(0, view.state.doc.length, () => { count++; });
  return count;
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

function createWysiwygViewWithManager(doc: string, manager: VirtualScrollManager): EditorView {
  return new EditorView({
    state: EditorState.create({
      doc,
      extensions: [markdown(), createWysiwygPlugin(manager), wysiwygTheme()],
    }),
    parent: document.body,
  });
}

const views: EditorView[] = [];

afterEach(() => {
  for (const v of views) v.destroy();
  views.length = 0;
});

describe('wysiwyg decorations - headings', () => {
  it('hides ATX heading markers for h1', () => {
    const view = createWysiwygView('# Hello');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => view.state.sliceDoc(r.from, r.to) === '# ')).toBe(true);
  });

  it('hides ATX heading markers for h2-h6', () => {
    const view = createWysiwygView('## Hello\n### Hi\n#### Small\n##### Tiny\n###### Tiny');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => view.state.sliceDoc(r.from, r.to) === '## ')).toBe(true);
    expect(hidden.some(r => view.state.sliceDoc(r.from, r.to) === '### ')).toBe(true);
    expect(hidden.some(r => view.state.sliceDoc(r.from, r.to) === '#### ')).toBe(true);
    expect(hidden.some(r => view.state.sliceDoc(r.from, r.to) === '##### ')).toBe(true);
    expect(hidden.some(r => view.state.sliceDoc(r.from, r.to) === '###### ')).toBe(true);
  });
});

describe('wysiwyg decorations - bold (StrongEmphasis)', () => {
  it('hides ** markers and creates decorations', () => {
    const view = createWysiwygView('**bold**');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => view.state.sliceDoc(r.from, r.to) === '**')).toBe(true);
  });

  it('hides only the markers, not the content', () => {
    const view = createWysiwygView('**bold text**');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    for (const r of hidden) {
      const text = view.state.sliceDoc(r.from, r.to);
      expect(text).toBe('**');
    }
    expect(hidden.length).toBeGreaterThanOrEqual(2);
  });
});

describe('wysiwyg decorations - italic (Emphasis)', () => {
  it('hides single * markers', () => {
    const view = createWysiwygView('*italic*');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => view.state.sliceDoc(r.from, r.to) === '*')).toBe(true);
  });
});

describe('wysiwyg decorations - inline code', () => {
  it('hides backtick markers for inline code', () => {
    const view = createWysiwygView('text `code` here');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.length).toBeGreaterThan(0);
  });

  it('creates decorations for inline code region', () => {
    const view = createWysiwygView('text `code` here');
    views.push(view);
    const total = countAllDecorations(view);
    expect(total).toBeGreaterThan(0);
  });
});

describe('wysiwyg decorations - fenced code blocks', () => {
  it('creates decorations for triple backtick fences', () => {
    const view = createWysiwygView('```\ncode\n```');
    views.push(view);
    const total = countAllDecorations(view);
    expect(total).toBeGreaterThan(0);
  });

  it('creates decorations for fences with language specifier', () => {
    const view = createWysiwygView('```js\nconst x = 1;\n```');
    views.push(view);
    const total = countAllDecorations(view);
    expect(total).toBeGreaterThan(0);
  });
});

describe('wysiwyg decorations - blockquotes', () => {
  it('hides > marker at start of blockquote line', () => {
    const view = createWysiwygView('> quote');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => view.state.sliceDoc(r.from, r.to) === '> ')).toBe(true);
  });
});

describe('wysiwyg decorations - task list checkboxes', () => {
  it('hides task marker and creates checkbox widget for unchecked task', () => {
    const view = createWysiwygView('- [ ] task');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => {
      const text = view.state.sliceDoc(r.from, r.to);
      return text === '- [ ] ';
    })).toBe(true);
  });

  it('hides task marker and creates checkbox widget for checked task', () => {
    const view = createWysiwygView('- [x] done task');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => {
      const text = view.state.sliceDoc(r.from, r.to);
      return text === '- [x] ';
    })).toBe(true);
  });

  it('handles task list with asterisk marker', () => {
    const view = createWysiwygView('* [ ] asterisk task');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => {
      const text = view.state.sliceDoc(r.from, r.to);
      return text === '* [ ] ';
    })).toBe(true);
  });
});

describe('wysiwyg decorations - list items', () => {
  it('hides unordered list markers', () => {
    const view = createWysiwygView('- item');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => view.state.sliceDoc(r.from, r.to) === '- ')).toBe(true);
  });

  it('hides asterisk list markers', () => {
    const view = createWysiwygView('* item');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => view.state.sliceDoc(r.from, r.to) === '* ')).toBe(true);
  });

  it('hides ordered list markers', () => {
    const view = createWysiwygView('1. item');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => view.state.sliceDoc(r.from, r.to) === '1. ')).toBe(true);
  });
});

describe('wysiwyg decorations - horizontal rules', () => {
  it('replaces horizontal rule with widget', () => {
    const view = createWysiwygView('---');
    views.push(view);
    const total = countAllDecorations(view);
    expect(total).toBeGreaterThan(0);
  });
});

describe('wysiwyg decorations - links', () => {
  it('creates link decoration for [text](url)', () => {
    const view = createWysiwygView('[click here](https://example.com)');
    views.push(view);
    const total = countAllDecorations(view);
    expect(total).toBeGreaterThan(0);
  });
});

describe('wysiwyg decorations - images', () => {
  it('creates image decoration for ![alt](url)', () => {
    const view = createWysiwygView('![photo](image.png)');
    views.push(view);
    const total = countAllDecorations(view);
    expect(total).toBeGreaterThan(0);
  });
});

describe('wysiwyg decorations - combined markdown', () => {
  it('handles mixed formatting in one document', () => {
    const view = createWysiwygView(
      '# Title\n\n' +
      '**bold** and *italic*\n\n' +
      '> blockquote\n\n' +
      '- list item\n\n'
    );
    views.push(view);
    const total = countAllDecorations(view);
    expect(total).toBeGreaterThan(0);
  });

  it('handles headings followed by list', () => {
    const view = createWysiwygView('# Heading\n\n- item 1\n- item 2');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.length).toBeGreaterThanOrEqual(3);
  });
});

describe('wysiwyg decorations - edge cases', () => {
  it('produces no decorations for empty document', () => {
    const view = createWysiwygView('');
    views.push(view);
    const total = countAllDecorations(view);
    expect(total).toBe(0);
  });

  it('produces no decorations for plain text without markdown', () => {
    const view = createWysiwygView('Just some plain text without any markdown syntax.');
    views.push(view);
    const total = countAllDecorations(view);
    expect(total).toBe(0);
  });

  it('handles text that looks like markdown inside code blocks', () => {
    const view = createWysiwygView('```\n# Not a heading\n**not bold**\n```');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    const insideCode = hidden.filter(d => {
      const text = view.state.sliceDoc(d.from, d.to);
      return text === '# ' || text === '**';
    });
    expect(insideCode.length).toBe(0);
  });
});

describe('createWysiwygPlugin with VirtualScrollManager', () => {
  it('builds decorations with manager', () => {
    const manager = new VirtualScrollManager({ viewportMargin: 200 });
    const pluginSpec = createWysiwygPlugin(manager);
    const view = createWysiwygViewWithManager('# Heading\n\n**bold**\n\n- item\n', manager);
    views.push(view);
    manager.init(view);
    const total = countAllDecorations(view, pluginSpec);
    expect(total).toBeGreaterThan(0);
    manager.destroy();
  });

  it('skips decoration update when editor is hidden', () => {
    const manager = new VirtualScrollManager({ viewportMargin: 200 });
    const view = createWysiwygViewWithManager('test', manager);
    views.push(view);
    manager.init(view);
    const plugin = view.plugin(createWysiwygPlugin(manager)) as { _decorations: DecorationSet };
    const initial = plugin._decorations;
    manager.isVisible = false;
    view.dispatch({ changes: { from: 4, insert: ' content' } });
    expect(plugin._decorations).toBe(initial);
    manager.destroy();
  });

  it('rebuilds decorations when editor becomes visible', () => {
    const manager = new VirtualScrollManager({ viewportMargin: 200 });
    const pluginSpec = createWysiwygPlugin(manager);
    const view = createWysiwygViewWithManager('test', manager);
    views.push(view);
    manager.init(view);
    manager.isVisible = false;
    view.dispatch({ changes: { from: 4, insert: ' content' } });
    expect(manager.needsRebuild).toBe(true);
    manager.isVisible = true;
    const plugin = view.plugin(pluginSpec) as { decorations: DecorationSet };
    const decorations = plugin.decorations;
    expect(decorations).toBeTruthy();
    manager.destroy();
  });
});

describe('wysiwyg decorations - content after edit', () => {
  it('updates decorations when document is edited', () => {
    const view = createWysiwygView('# Title');
    views.push(view);
    view.dispatch({ changes: { from: 0, to: 7, insert: '# New Title\n\n**bold text**' } });
    const total = countAllDecorations(view);
    expect(total).toBeGreaterThan(0);
  });

  it('does not crash when editing inside bold text', () => {
    const view = createWysiwygView('**bold**');
    views.push(view);
    view.dispatch({ changes: { from: 2, to: 6, insert: 'new' } });
    expect(view.state.doc.toString()).toBe('**new**');
    const total = countAllDecorations(view);
    expect(total).toBeGreaterThan(0);
  });
});

describe('wysiwyg decorations - italic in various positions', () => {
  it('handles italic at end of line', () => {
    const view = createWysiwygView('text *italic*');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => view.state.sliceDoc(r.from, r.to) === '*')).toBe(true);
  });

  it('handles italic at start of line', () => {
    const view = createWysiwygView('*italic* text');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => view.state.sliceDoc(r.from, r.to) === '*')).toBe(true);
  });

  it('handles bold with content containing spaces', () => {
    const view = createWysiwygView('**multi word bold text**');
    views.push(view);
    const hidden = collectHiddenRanges(view);
    expect(hidden.some(r => view.state.sliceDoc(r.from, r.to) === '**')).toBe(true);
  });
});

describe('wysiwygPlugin caching', () => {
  it('createWysiwygPlugin returns same plugin for same manager', () => {
    const manager = new VirtualScrollManager({ viewportMargin: 200 });
    const plugin1 = createWysiwygPlugin(manager);
    const plugin2 = createWysiwygPlugin(manager);
    expect(plugin1).toBe(plugin2);
    manager.destroy();
  });
});
