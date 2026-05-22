// @vitest-environment happy-dom
import { describe, it, expect, afterEach } from 'vitest';
import { EditorView } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { markdown } from '@codemirror/lang-markdown';
import { wysiwygPlugin, wysiwygTheme, hiddenMarker } from './wysiwyg';
import type { DecorationSet } from '@codemirror/view';

function collectDecorations(view: EditorView): Array<{ from: number; to: number; class: string }> {
  const decorations: Array<{ from: number; to: number; class: string }> = [];
  const inst = view.plugin(wysiwygPlugin) as { decorations: DecorationSet } | undefined;
  if (!inst) return decorations;
  inst.decorations.between(0, view.state.doc.length, (from, to, value) => {
    if (value !== hiddenMarker && value.spec?.class) {
      decorations.push({ from, to, class: value.spec.class });
    }
  });
  return decorations;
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

describe('heading styles for all levels', () => {
  it('applies heading-4 style to h4 content', () => {
    const view = createWysiwygView('#### Small heading');
    views.push(view);
    const decos = collectDecorations(view);
    expect(decos.some(d => d.class.includes('cm-wysiwyg-heading-4'))).toBe(true);
  });

  it('applies heading-5 style to h5 content', () => {
    const view = createWysiwygView('##### Tiny heading');
    views.push(view);
    const decos = collectDecorations(view);
    expect(decos.some(d => d.class.includes('cm-wysiwyg-heading-5'))).toBe(true);
  });

  it('applies heading-6 style to h6 content', () => {
    const view = createWysiwygView('###### Smallest heading');
    views.push(view);
    const decos = collectDecorations(view);
    expect(decos.some(d => d.class.includes('cm-wysiwyg-heading-6'))).toBe(true);
  });
});
