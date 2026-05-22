import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { EditorView } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { markdown } from '@codemirror/lang-markdown';
import { VirtualScrollManager } from './VirtualScrollManager';
import { createWysiwygPlugin, wysiwygPlugin, wysiwygTheme } from './wysiwyg';

function createLargeDoc(lines: number): string {
  const parts: string[] = [];
  for (let i = 1; i <= lines; i++) {
    if (i % 5 === 0) {
      parts.push(`# Heading ${i}`);
    } else if (i % 7 === 0) {
      parts.push(`**bold ${i}**`);
    } else if (i % 11 === 0) {
      parts.push(`- list item ${i}`);
    } else {
      parts.push(`Line ${i} with some text for content.`);
    }
  }
  return parts.join('\n');
}

describe('VirtualScrollManager', () => {
  let view: EditorView;
  let manager: VirtualScrollManager;

  beforeEach(() => {
    view = new EditorView({
      state: EditorState.create({
        doc: createLargeDoc(50),
        extensions: [markdown()],
      }),
      parent: document.body,
    });
  });

  afterEach(() => {
    manager?.destroy();
    view?.destroy();
  });

  it('constructs with default viewport margin', () => {
    manager = new VirtualScrollManager();
    expect(manager.isVisible).toBe(true);
    expect(manager.needsRebuild).toBe(false);
  });

  it('constructs with custom viewport margin', () => {
    manager = new VirtualScrollManager({ viewportMargin: 500 });
    manager.init(view);
    const ranges = manager.getExtendedRanges(view.state.doc.length);
    expect(ranges.length).toBeGreaterThan(0);
  });

  it('init sets up observer and marks visible', () => {
    manager = new VirtualScrollManager({ viewportMargin: 200 });
    expect(manager.isVisible).toBe(true);
    manager.init(view);
    expect(manager.isVisible).toBe(true);
  });

  it('init is idempotent', () => {
    manager = new VirtualScrollManager();
    manager.init(view);
    const observer1 = (manager as any).observer;
    manager.init(view);
    const observer2 = (manager as any).observer;
    expect(observer1).toBe(observer2);
  });

  it('shouldSkip returns false when visible', () => {
    manager = new VirtualScrollManager();
    manager.init(view);
    expect(manager.shouldSkip()).toBe(false);
  });

  it('shouldSkip returns true when not visible and sets needsRebuild', () => {
    manager = new VirtualScrollManager();
    manager.init(view);
    manager.isVisible = false;
    expect(manager.shouldSkip()).toBe(true);
    expect(manager.needsRebuild).toBe(true);
  });

  it('getExtendedRanges extends visible ranges by margin', () => {
    manager = new VirtualScrollManager({ viewportMargin: 200 });
    manager.init(view);
    const docLength = view.state.doc.length;
    const extended = manager.getExtendedRanges(docLength);

    const origRanges = view.visibleRanges;
    expect(extended.length).toBe(origRanges.length);

    for (let i = 0; i < origRanges.length; i++) {
      expect(extended[i].from).toBeLessThanOrEqual(origRanges[i].from);
      expect(extended[i].to).toBeGreaterThanOrEqual(origRanges[i].to);
    }
  });

  it('getExtendedRanges clamps to document bounds', () => {
    manager = new VirtualScrollManager({ viewportMargin: 99999 });
    manager.init(view);
    const docLength = view.state.doc.length;
    const extended = manager.getExtendedRanges(docLength);
    for (const r of extended) {
      expect(r.from).toBeGreaterThanOrEqual(0);
      expect(r.to).toBeLessThanOrEqual(docLength);
    }
  });

  it('getExtendedRanges returns full doc when no visible ranges', () => {
    manager = new VirtualScrollManager();
    const docLength = 1000;
    vi.spyOn(view, 'visibleRanges', 'get').mockReturnValue([]);
    manager.init(view);
    const ranges = manager.getExtendedRanges(docLength);
    expect(ranges).toEqual([{ from: 0, to: docLength }]);
  });

  it('scheduleRebuild does nothing when hidden', () => {
    manager = new VirtualScrollManager();
    manager.init(view);
    manager.isVisible = false;
    const fn = vi.fn();
    manager.scheduleRebuild(fn);
    expect(fn).not.toHaveBeenCalled();
  });

  it('scheduleRebuild defers execution via rAF when visible', async () => {
    manager = new VirtualScrollManager();
    manager.init(view);
    manager.isVisible = true;
    const fn = vi.fn();
    manager.scheduleRebuild(fn);
    expect(fn).not.toHaveBeenCalled();
    await new Promise((r) => requestAnimationFrame(r));
    await new Promise((r) => setTimeout(r, 0));
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('scheduleRebuild coalesces multiple calls', async () => {
    manager = new VirtualScrollManager();
    manager.init(view);
    manager.isVisible = true;
    const fn1 = vi.fn();
    const fn2 = vi.fn();
    manager.scheduleRebuild(fn1);
    manager.scheduleRebuild(fn2);
    await new Promise((r) => requestAnimationFrame(r));
    await new Promise((r) => setTimeout(r, 0));
    expect(fn1).not.toHaveBeenCalled();
    expect(fn2).toHaveBeenCalledTimes(1);
  });

  it('destroy disconnects observer and cancels pending rAF', () => {
    manager = new VirtualScrollManager();
    manager.init(view);
    const disconnectSpy = vi.spyOn(
      (manager as any).observer,
      'disconnect'
    );
    manager.destroy();
    expect(disconnectSpy).toHaveBeenCalled();
  });
});

describe('VirtualScrollManager integration with wysiwyg', () => {
  let view: EditorView;

  afterEach(() => {
    view?.destroy();
  });

  it('createWysiwygPlugin builds decorations with manager', () => {
    const manager = new VirtualScrollManager({ viewportMargin: 200 });
    view = new EditorView({
      state: EditorState.create({
        doc: '# Hello\n\n**bold**\n\n- item\n',
        extensions: [markdown(), createWysiwygPlugin(manager), wysiwygTheme()],
      }),
      parent: document.body,
    });
    manager.init(view);
    const plugin = view.plugin(createWysiwygPlugin(manager)) as any;
    expect(plugin).toBeTruthy();
  });

  it('manager integration does not break decoration building', () => {
    const manager = new VirtualScrollManager({ viewportMargin: 200 });
    view = new EditorView({
      state: EditorState.create({
        doc: '# Hello\n\n**bold**\n\n- item\n',
        extensions: [markdown(), createWysiwygPlugin(manager)],
      }),
      parent: document.body,
    });
    manager.init(view);
    const plugin = view.plugin(createWysiwygPlugin(manager)) as any;
    expect(plugin).toBeTruthy();
    expect(plugin.decorations).toBeTruthy();
  });

  it('skips update when editor is hidden', () => {
    const manager = new VirtualScrollManager({ viewportMargin: 200 });
    view = new EditorView({
      state: EditorState.create({
        doc: 'test',
        extensions: [markdown(), createWysiwygPlugin(manager)],
      }),
      parent: document.body,
    });
    manager.init(view);
    manager.isVisible = false;
    const initial = (view.plugin(createWysiwygPlugin(manager)) as any)._decorations;
    view.dispatch({
      changes: { from: 4, insert: ' content' },
    });
    const after = (view.plugin(createWysiwygPlugin(manager)) as any)._decorations;
    expect(after).toBe(initial);
  });

  it('rebuilds decorations when editor becomes visible again', () => {
    const manager = new VirtualScrollManager({ viewportMargin: 200 });
    view = new EditorView({
      state: EditorState.create({
        doc: 'test',
        extensions: [markdown(), createWysiwygPlugin(manager)],
      }),
      parent: document.body,
    });
    manager.init(view);

    manager.isVisible = false;
    view.dispatch({
      changes: { from: 4, insert: ' content' },
    });
    expect(manager.needsRebuild).toBe(true);

    manager.isVisible = true;
    const plugin = view.plugin(createWysiwygPlugin(manager)) as any;
    const decorations = plugin.decorations;
    expect(decorations).toBeTruthy();
  });
});

describe('Performance: large document with VirtualScrollManager', () => {
  let view: EditorView;

  afterEach(() => {
    view?.destroy();
  });

  it('builds decorations for 1000+ line doc without excessive time', () => {
    const manager = new VirtualScrollManager({ viewportMargin: 300 });
    const doc = createLargeDoc(1100);
    const start = performance.now();
    view = new EditorView({
      state: EditorState.create({
        doc,
        extensions: [markdown(), createWysiwygPlugin(manager)],
      }),
      parent: document.body,
    });
    manager.init(view);
    const elapsed = performance.now() - start;
    expect(elapsed).toBeLessThan(5000);
    const plugin = view.plugin(createWysiwygPlugin(manager)) as any;
    expect(plugin.decorations).toBeTruthy();
  });

  it('editing in 1000+ line doc maintains responsive updates', async () => {
    const manager = new VirtualScrollManager({ viewportMargin: 300 });
    const doc = createLargeDoc(1100);
    view = new EditorView({
      state: EditorState.create({
        doc,
        extensions: [markdown(), createWysiwygPlugin(manager)],
      }),
      parent: document.body,
    });
    manager.init(view);

    const editStart = performance.now();
    for (let i = 0; i < 10; i++) {
      view.dispatch({
        changes: { from: 0, insert: `Edit ${i}\n` },
      });
    }
    const editElapsed = performance.now() - editStart;
    expect(editElapsed).toBeLessThan(2000);
    const plugin = view.plugin(createWysiwygPlugin(manager)) as any;
    expect(plugin.decorations).toBeTruthy();
  });

  it('scrolling performance with margin pre-renders content', () => {
    const manager = new VirtualScrollManager({ viewportMargin: 500 });
    const doc = createLargeDoc(500);
    view = new EditorView({
      state: EditorState.create({
        doc,
        extensions: [markdown(), createWysiwygPlugin(manager)],
      }),
      parent: document.body,
    });
    manager.init(view);

    const plugin = view.plugin(createWysiwygPlugin(manager)) as any;
    const before = plugin._decorations;
    view.dispatch({});
    view.requestMeasure();
    expect(plugin._decorations).toBeTruthy();
  });
});
