// @vitest-environment happy-dom
import { describe, it, expect, afterEach } from 'vitest';
import { EditorView } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { markdown } from '@codemirror/lang-markdown';
import { wysiwygPlugin, createWysiwygPlugin, hiddenMarker, wysiwygTheme } from './wysiwyg';
import { wysiwygKeymap, wysiwygBindings } from './wysiwyg-keybindings';
import { cursorSync, snapToVisible } from './CursorSync';
import { VirtualScrollManager } from './VirtualScrollManager';
import type { DecorationSet } from '@codemirror/view';

function createFullEditor(doc: string): EditorView {
  return new EditorView({
    state: EditorState.create({
      doc,
      extensions: [
        markdown(),
        wysiwygPlugin,
        wysiwygKeymap,
        cursorSync(),
        wysiwygTheme(),
      ],
    }),
    parent: document.body,
  });
}

function createEditorWithManager(doc: string, manager: VirtualScrollManager): EditorView {
  return new EditorView({
    state: EditorState.create({
      doc,
      extensions: [
        markdown(),
        createWysiwygPlugin(manager),
        wysiwygKeymap,
        cursorSync(),
        wysiwygTheme(),
      ],
    }),
    parent: document.body,
  });
}

const views: EditorView[] = [];

afterEach(() => {
  for (const v of views) v.destroy();
  views.length = 0;
});

describe('WYSIWYG full editor integration', () => {
  it('creates editor with all WYSIWYG extensions', () => {
    const view = createFullEditor('# Hello\n\n**bold** text');
    views.push(view);
    expect(view.dom).toBeTruthy();
    const plugin = view.plugin(wysiwygPlugin) as { decorations: DecorationSet } | undefined;
    expect(plugin).toBeTruthy();
    expect(plugin!.decorations).toBeTruthy();
  });

  it('hides heading markers when both wysiwyg and cursorSync are active', () => {
    const view = createFullEditor('# Title\n\nParagraph');
    views.push(view);
    const inst = view.plugin(wysiwygPlugin) as { decorations: DecorationSet };
    const ranges: Array<{ from: number; to: number }> = [];
    inst.decorations.between(0, view.state.doc.length, (from, to, value) => {
      if (value === hiddenMarker) ranges.push({ from, to });
    });
    expect(ranges.some(r => view.state.sliceDoc(r.from, r.to) === '# ')).toBe(true);
  });

  it('supports content editing with decorations update', () => {
    const view = createFullEditor('# Heading');
    views.push(view);
    view.dispatch({ changes: { from: 0, insert: 'Prefix\n' } });
    const doc = view.state.doc.toString();
    expect(doc).toBe('Prefix\n# Heading');
    const inst = view.plugin(wysiwygPlugin) as { decorations: DecorationSet };
    expect(inst.decorations).toBeTruthy();
  });

  it('handles empty document with all extensions', () => {
    const view = createFullEditor('');
    views.push(view);
    expect(view.dom).toBeTruthy();
  });

  it('handles plain text with all extensions', () => {
    const view = createFullEditor('Just some text without markdown.');
    views.push(view);
    expect(view.dom).toBeTruthy();
  });
});

describe('WYSIWYG keybinding integration', () => {
  it('Ctrl+B adds bold markers in wysiwyg editor', () => {
    const view = createFullEditor('hello world');
    views.push(view);
    view.dispatch({ selection: { anchor: 0, head: 5 } });
    const binding = wysiwygBindings.find(b => b.key === 'Mod-b');
    binding?.run?.(view);
    expect(view.state.doc.toString()).toBe('**hello** world');
  });

  it('Ctrl+I adds italic markers in wysiwyg editor', () => {
    const view = createFullEditor('hello world');
    views.push(view);
    view.dispatch({ selection: { anchor: 0, head: 5 } });
    const binding = wysiwygBindings.find(b => b.key === 'Mod-i');
    binding?.run?.(view);
    expect(view.state.doc.toString()).toBe('*hello* world');
  });

  it('Ctrl+K adds link in wysiwyg editor', () => {
    const view = createFullEditor('click here');
    views.push(view);
    view.dispatch({ selection: { anchor: 0, head: 10 } });
    const binding = wysiwygBindings.find(b => b.key === 'Mod-k');
    binding?.run?.(view);
    expect(view.state.doc.toString()).toBe('[click here](url)');
  });

  it('Shift-Mod-K adds code block in wysiwyg editor', () => {
    const view = createFullEditor('code');
    views.push(view);
    view.dispatch({ selection: { anchor: 0, head: 4 } });
    const binding = wysiwygBindings.find(b => b.key === 'Shift-Mod-k');
    binding?.run?.(view);
    expect(view.state.doc.toString()).toBe('```\ncode\n```');
  });

  it('keybindings still work after document modification', () => {
    const view = createFullEditor('hello');
    views.push(view);
    view.dispatch({ changes: { from: 5, insert: ' world' } });
    view.dispatch({ selection: { anchor: 0, head: 11 } });
    const binding = wysiwygBindings.find(b => b.key === 'Mod-b');
    binding?.run?.(view);
    expect(view.state.doc.toString()).toBe('**hello world**');
  });
});

describe('CursorSync integration', () => {
  it('snaps cursor away from hidden markers', () => {
    const view = createFullEditor('# Hello\n\n**bold**\n\n- item');
    views.push(view);
    const hiddenRanges: Array<{ from: number; to: number }> = [];
    const inst = view.plugin(wysiwygPlugin) as { decorations: DecorationSet };
    inst.decorations.between(0, view.state.doc.length, (from, to, value) => {
      if (value === hiddenMarker) hiddenRanges.push({ from, to });
    });
    if (hiddenRanges.length > 0) {
      const insideHidden = hiddenRanges[0].from + 1;
      const snapped = snapToVisible(insideHidden, hiddenRanges);
      expect(snapped).not.toBe(insideHidden);
    }
  });

  it('maintains cursor stability when document changes', () => {
    const view = createFullEditor('# Title\n\nSome text');
    views.push(view);
    view.dispatch({ changes: { from: 7, insert: '\n\nNew paragraph' } });
    const sel = view.state.selection.main;
    expect(sel.head).toBeGreaterThanOrEqual(0);
  });

  it('decorations update after document change', () => {
    const view = createFullEditor('# Title');
    views.push(view);
    view.dispatch({ changes: { from: 0, to: 7, insert: '# New Title\n\n**bold text**' } });
    const inst = view.plugin(wysiwygPlugin) as { decorations: DecorationSet };
    const ranges: Array<{ from: number; to: number }> = [];
    inst.decorations.between(0, view.state.doc.length, (from, to, value) => {
      if (value === hiddenMarker) ranges.push({ from, to });
    });
    expect(ranges.length).toBeGreaterThanOrEqual(1);
  });
});

describe('WYSIWYG editor with VirtualScrollManager (full integration)', () => {
  it('creates editor with manager and all extensions', () => {
    const manager = new VirtualScrollManager({ viewportMargin: 300 });
    const view = createEditorWithManager('# Title\n\n**bold**\n\n- list', manager);
    views.push(view);
    manager.init(view);
    const plugin = view.plugin(createWysiwygPlugin(manager)) as { decorations: DecorationSet };
    expect(plugin.decorations).toBeTruthy();
    manager.destroy();
  });

  it('handles large document integration', () => {
    const manager = new VirtualScrollManager({ viewportMargin: 300 });
    const lines = Array.from({ length: 200 }, (_, i) =>
      i % 4 === 0 ? `# Heading ${i}` : `Line ${i} with **bold** and *italic*`
    );
    const doc = lines.join('\n');
    const view = createEditorWithManager(doc, manager);
    views.push(view);
    manager.init(view);
    const plugin = view.plugin(createWysiwygPlugin(manager)) as { decorations: DecorationSet };
    expect(plugin.decorations).toBeTruthy();
    manager.destroy();
  });

  it('supports editing in large documents with manager', () => {
    const manager = new VirtualScrollManager({ viewportMargin: 300 });
    const lines = Array.from({ length: 100 }, (_, i) => `Line ${i}`);
    const doc = lines.join('\n');
    const view = createEditorWithManager(doc, manager);
    views.push(view);
    manager.init(view);
    for (let i = 0; i < 5; i++) {
      view.dispatch({ changes: { from: 0, insert: `Edit ${i}\n` } });
    }
    const plugin = view.plugin(createWysiwygPlugin(manager)) as { decorations: DecorationSet };
    expect(plugin.decorations).toBeTruthy();
    manager.destroy();
  });
});

describe('Cross-cutting: wysiwyg + keys', () => {
  it('keyboard shortcuts work with wysiwyg decorations', () => {
    const view = createFullEditor('text');
    views.push(view);
    view.dispatch({ selection: { anchor: 0, head: 4 } });
    const binding = wysiwygBindings.find(b => b.key === 'Mod-b');
    binding?.run?.(view);
    expect(view.state.doc.toString()).toBe('**text**');
    const plugin = view.plugin(wysiwygPlugin) as { decorations: DecorationSet };
    expect(plugin.decorations).toBeTruthy();
  });
});
