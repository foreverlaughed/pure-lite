// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { EditorView } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { markdown } from '@codemirror/lang-markdown';
import { linter, forceLinting, forEachDiagnostic } from '@codemirror/lint';
import type { Diagnostic } from '@codemirror/lint';
import { markdownLinter } from './markdown-lint';

function createView(doc: string) {
  return new EditorView({
    state: EditorState.create({
      doc,
      extensions: [markdown(), linter(markdownLinter())],
    }),
    parent: document.body,
  });
}

async function getDiagnostics(view: EditorView): Promise<readonly Diagnostic[]> {
  forceLinting(view);
  await new Promise((r) => setTimeout(r, 0));
  const result: Diagnostic[] = [];
  forEachDiagnostic(view.state, (d) => result.push(d));
  return result;
}

describe('markdownLinter', () => {
  it('reports no diagnostics for clean markdown', async () => {
    const view = createView('# Hello\n\nThis is **bold** and *italic*.\n\n- list item\n');
    const diags = await getDiagnostics(view);
    expect(diags.length).toBe(0);
    view.destroy();
  });

  it('reports warning for unclosed fenced code block', async () => {
    const view = createView('Some text\n\n```\ncode without closing\n');
    const diags = await getDiagnostics(view);
    expect(diags.length).toBeGreaterThanOrEqual(1);
    expect(diags.some((d) => d.message.includes('代码块'))).toBe(true);
    view.destroy();
  });

  it('reports no warning for properly closed fenced code block', async () => {
    const view = createView('```javascript\nconst x = 1;\n```\n\nNormal text');
    const diags = await getDiagnostics(view);
    expect(diags.some((d) => d.message.includes('代码块'))).toBe(false);
    view.destroy();
  });

  it('reports warning for unclosed inline code', async () => {
    const view = createView('This is `unclosed inline code');
    const diags = await getDiagnostics(view);
    expect(diags.some((d) => d.message.includes('行内代码'))).toBe(true);
    view.destroy();
  });

  it('reports no warning for properly closed inline code', async () => {
    const view = createView('This is `inline code` here.');
    const diags = await getDiagnostics(view);
    expect(diags.some((d) => d.message.includes('行内代码'))).toBe(false);
    view.destroy();
  });

  it('reports error for heading without space after #', async () => {
    const view = createView('#Heading without space\n\n## Another heading\n');
    const diags = await getDiagnostics(view);
    expect(diags.some((d) => d.message.includes('空格'))).toBe(true);
    view.destroy();
  });

  it('reports no error for proper headings', async () => {
    const view = createView('# Heading with space\n\n## Subheading\n');
    const diags = await getDiagnostics(view);
    expect(diags.some((d) => d.message.includes('空格'))).toBe(false);
    view.destroy();
  });

  it('reports error for unclosed link syntax', async () => {
    const view = createView('Click [here](http://example.com');
    const diags = await getDiagnostics(view);
    expect(diags.some((d) => d.message.includes('链接'))).toBe(true);
    view.destroy();
  });

  it('reports no error for proper link', async () => {
    const view = createView('Click [here](http://example.com)');
    const diags = await getDiagnostics(view);
    expect(diags.some((d) => d.message.includes('链接'))).toBe(false);
    view.destroy();
  });

  it('reports no diagnostics for empty document', async () => {
    const view = createView('');
    const diags = await getDiagnostics(view);
    expect(diags.length).toBe(0);
    view.destroy();
  });

  it('reports no diagnostics for complex valid markdown', async () => {
    const view = createView(
      '# Title\n\n' +
      'Paragraph with **bold**, *italic*, ~~strikethrough~~, and `code`.\n\n' +
      '> Blockquote\n\n' +
      '```js\n' +
      'const x = 1;\n' +
      '```\n\n' +
      '- [x] Task\n' +
      '- Item\n\n' +
      '---\n\n' +
      '[Link](https://example.com)\n'
    );
    const diags = await getDiagnostics(view);
    const hasNonSourceDiags = diags.some((d) => d.source === 'markdown-lint');
    expect(hasNonSourceDiags).toBe(false);
    view.destroy();
  });
});
