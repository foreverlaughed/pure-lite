import { describe, it, expect, afterEach } from 'vitest';
import { EditorView } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { wysiwygBindings } from './wysiwyg-keybindings';

const views: EditorView[] = [];

function createView(doc: string): EditorView {
  const state = EditorState.create({ doc });
  const view = new EditorView({ state });
  views.push(view);
  return view;
}

function run(key: string, input: string, selFrom: number, selTo: number) {
  const view = createView(input);
  view.dispatch({ selection: { anchor: selFrom, head: selTo } });
  const binding = wysiwygBindings.find(b => b.key === key);
  if (binding?.run) {
    binding.run(view);
  }
  const doc = view.state.doc.toString();
  const sel = view.state.selection.main;
  return { doc, from: sel.anchor, to: sel.head };
}

afterEach(() => {
  for (const v of views) v.destroy();
  views.length = 0;
});

describe('Ctrl+B bold', () => {
  const key = 'Mod-b';

  it('wraps selected text with ** markers', () => {
    const result = run(key, 'hello world', 0, 5);
    expect(result.doc).toBe('**hello** world');
    expect(result.from).toBe(2);
    expect(result.to).toBe(7);
  });

  it('inserts empty ** markers with no selection', () => {
    const result = run(key, 'hello world', 5, 5);
    expect(result.doc).toBe('hello**** world');
    expect(result.from).toBe(7);
    expect(result.to).toBe(7);
  });

  it('removes ** markers when text is already bold', () => {
    const result = run(key, '**hello** world', 0, 9);
    expect(result.doc).toBe('hello world');
    expect(result.from).toBe(0);
    expect(result.to).toBe(5);
  });

  it('does not unwrap when only one side has marker', () => {
    const result = run(key, '**hello', 0, 7);
    expect(result.doc).toBe('****hello**');
  });

  it('applies bold to italic text', () => {
    const result = run(key, '*hello* world', 0, 7);
    expect(result.doc).toBe('***hello*** world');
    expect(result.from).toBe(2);
    expect(result.to).toBe(9);
  });

  it('removes bold from bold-italic text', () => {
    const result = run(key, '***hello*** world', 0, 11);
    expect(result.doc).toBe('*hello* world');
    expect(result.from).toBe(0);
    expect(result.to).toBe(7);
  });
});

describe('Ctrl+I italic', () => {
  const key = 'Mod-i';

  it('wraps selected text with * markers', () => {
    const result = run(key, 'hello world', 0, 5);
    expect(result.doc).toBe('*hello* world');
    expect(result.from).toBe(1);
    expect(result.to).toBe(6);
  });

  it('inserts empty marker pair with no selection', () => {
    const result = run(key, 'hello world', 5, 5);
    expect(result.doc).toBe('hello** world');
    expect(result.from).toBe(6);
    expect(result.to).toBe(6);
  });

  it('removes * markers when text is already italic', () => {
    const result = run(key, '*hello* world', 0, 7);
    expect(result.doc).toBe('hello world');
    expect(result.from).toBe(0);
    expect(result.to).toBe(5);
  });

  it('applies italic to bold text producing bold-italic', () => {
    const result = run(key, '**hello** world', 0, 9);
    expect(result.doc).toBe('***hello*** world');
    expect(result.from).toBe(1);
    expect(result.to).toBe(10);
  });
});

describe('Ctrl+K link', () => {
  const key = 'Mod-k';

  it('wraps selected text in markdown link', () => {
    const result = run(key, 'hello world', 0, 5);
    expect(result.doc).toBe('[hello](url) world');
  });

  it('selects URL part when text is selected', () => {
    const result = run(key, 'hello world', 0, 5);
    expect(result.from).toBe(8);
    expect(result.to).toBe(11);
  });

  it('inserts link with URL part selectable', () => {
    const result = run(key, 'hello world', 0, 5);
    const url = result.doc.slice(result.from, result.to);
    expect(url).toBe('url');
  });

  it('inserts placeholder link with no selection', () => {
    const result = run(key, 'hello world', 5, 5);
    expect(result.doc).toBe('hello[链接文字](url) world');
  });

  it('selects link text placeholder when no text selected', () => {
    const result = run(key, 'hello world', 5, 5);
    expect(result.from).toBe(6);
    expect(result.to).toBe(10);
  });
});

describe('Ctrl+Shift+K code block', () => {
  const key = 'Shift-Mod-k';

  it('wraps selected text in code fence', () => {
    const result = run(key, 'hello world', 0, 5);
    expect(result.doc).toBe('```\nhello\n``` world');
  });

  it('inserts empty code block with no selection', () => {
    const result = run(key, 'hello world', 5, 5);
    expect(result.doc).toBe('hello```\n\n``` world');
  });

  it('places cursor inside code block when no selection', () => {
    const result = run(key, 'hello world', 5, 5);
    expect(result.from).toBe(9);
    expect(result.to).toBe(9);
  });
});

describe('Ctrl+Shift+M math', () => {
  const key = 'Shift-Mod-m';

  it('wraps selected text in math block', () => {
    const result = run(key, 'hello world', 0, 5);
    expect(result.doc).toBe('$$\nhello\n$$ world');
    expect(result.from).toBe(3);
    expect(result.to).toBe(8);
  });

  it('inserts empty math block with no selection', () => {
    const result = run(key, 'hello world', 5, 5);
    expect(result.doc).toBe('hello$$\n\n$$ world');
    expect(result.from).toBe(8);
    expect(result.to).toBe(8);
  });
});
