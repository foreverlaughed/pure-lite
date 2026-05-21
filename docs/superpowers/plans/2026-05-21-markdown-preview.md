# Markdown Preview Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Markdown rendering pipeline (unified/remark/rehype) with split view and full-screen preview modes.

**Architecture:** Pure function `renderMarkdown()` processes markdown → HTML via unified pipeline. Preview.svelte renders via `{@html}`. Editor emits content changes, App orchestrates layout modes. Separate debounce for preview updates.

**Tech Stack:** unified, remark-parse, remark-gfm, remark-rehype, rehype-stringify, rehype-raw, rehype-highlight, highlight.js, Svelte 5 runes

---

### Task 1: Install dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install unified ecosystem packages**

Run: `npm install unified remark-parse remark-gfm remark-rehype rehype-stringify rehype-raw rehype-highlight`

### Task 2: Create markdown-renderer.ts — unified pipeline

**Files:**
- Create: `src/lib/markdown-renderer.ts`
- Test: `src/lib/markdown-renderer.test.ts`

- [ ] **Step 1: Create the renderer module**

```ts
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import rehypeRaw from 'rehype-raw';
import rehypeHighlight from 'rehype-highlight';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createImagePlugin() {
  return function transformer(tree: any) {
    function visit(node: any) {
      if (node.type === 'element' && node.tagName === 'img') {
        const src = node.properties?.src || '';
        const alt = node.properties?.alt || '';
        if (src.startsWith('http://') || src.startsWith('https://')) {
          // Remote image: replace with alt text only
          node.tagName = 'span';
          node.properties = { className: 'remote-image-alt' };
          node.children = [{ type: 'text', value: `[图片: ${alt}]` }];
        } else if (src && !src.startsWith('file://') && !src.startsWith('data:')) {
          // Local relative path: prefix with file://
          node.properties.src = `file:///${src.replace(/^\/+/, '')}`;
        }
      }
      if (node.children) {
        node.children.forEach(visit);
      }
    }
    if (tree.children) {
      tree.children.forEach(visit);
    }
  };
}

export function renderMarkdown(content: string, fileType: 'md' | 'txt'): string {
  if (fileType === 'txt') {
    return `<pre class="plain-text-preview">${escapeHtml(content)}</pre>`;
  }

  const result = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(createImagePlugin)
    .use(rehypeHighlight)
    .use(rehypeStringify)
    .processSync(content);

  return String(result);
}
```

- [ ] **Step 2: Write tests**

```ts
import { describe, it, expect } from 'vitest';
import { renderMarkdown } from './markdown-renderer';

describe('renderMarkdown', () => {
  it('renders basic markdown headings', () => {
    const html = renderMarkdown('# Hello', 'md');
    expect(html).toContain('<h1>');
    expect(html).toContain('Hello');
  });

  it('renders bold and italic', () => {
    const html = renderMarkdown('**bold** and *italic*', 'md');
    expect(html).toContain('<strong>bold</strong>');
    expect(html).toContain('<em>italic</em>');
  });

  it('renders unordered lists', () => {
    const html = renderMarkdown('- item 1\n- item 2', 'md');
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>item 1</li>');
    expect(html).toContain('<li>item 2</li>');
  });

  it('renders ordered lists', () => {
    const html = renderMarkdown('1. first\n2. second', 'md');
    expect(html).toContain('<ol>');
    expect(html).toContain('<li>first</li>');
    expect(html).toContain('<li>second</li>');
  });

  it('renders links', () => {
    const html = renderMarkdown('[text](https://example.com)', 'md');
    expect(html).toContain('<a href="https://example.com">text</a>');
  });

  it('renders blockquotes', () => {
    const html = renderMarkdown('> quote text', 'md');
    expect(html).toContain('<blockquote>');
    expect(html).toContain('quote text');
  });

  it('renders task lists with checkboxes', () => {
    const html = renderMarkdown('- [x] done\n- [ ] todo', 'md');
    expect(html).toContain('type="checkbox"');
    expect(html).toContain('checked');
    expect(html).toContain('disabled');
  });

  it('renders code blocks with syntax highlighting', () => {
    const html = renderMarkdown('```js\nconst x = 1;\n```', 'md');
    expect(html).toContain('<pre><code');
    expect(html).toContain('const');
  });

  it('degrades remote image URLs to alt text', () => {
    const html = renderMarkdown('![alt](https://example.com/img.png)', 'md');
    expect(html).not.toContain('<img');
    expect(html).toContain('[图片: alt]');
  });

  it('prefixes local image paths with file://', () => {
    const html = renderMarkdown('![local](image.png)', 'md');
    expect(html).toContain('file:///image.png');
  });

  it('does not alter file:// images', () => {
    const html = renderMarkdown('![local](file:///C:/img.png)', 'md');
    expect(html).toContain('src="file:///C:/img.png"');
  });

  it('renders plain text for .txt files', () => {
    const html = renderMarkdown('**not bold**', 'txt');
    expect(html).toContain('**not bold**');
    expect(html).toContain('<pre');
  });

  it('escapes HTML in .txt files', () => {
    const html = renderMarkdown('<script>alert(1)</script>', 'txt');
    expect(html).toContain('&lt;script&gt;');
  });

  it('renders inline code', () => {
    const html = renderMarkdown('Use `code` here', 'md');
    expect(html).toContain('<code>code</code>');
  });

  it('renders horizontal rules', () => {
    const html = renderMarkdown('---', 'md');
    expect(html).toContain('<hr');
  });

  it('renders tables', () => {
    const md = '| a | b |\n|---|---|\n| 1 | 2 |';
    const html = renderMarkdown(md, 'md');
    expect(html).toContain('<table>');
    expect(html).toContain('<td>1</td>');
  });
});
```

### Task 3: Create Preview.svelte component

**Files:**
- Create: `src/lib/Preview.svelte`

- [ ] **Step 1: Create Preview component**

```svelte
<script lang="ts">
  let { html = '', fileType = 'md' }: { html: string; fileType: 'md' | 'txt' } = $props();
</script>

<div class="preview-container" class:is-plain={fileType === 'txt'}>
  {@html html}
</div>

<style>
  .preview-container {
    height: 100%;
    overflow-y: auto;
    padding: 32px 40px;
    background: #FAF8F4;
    color: #2D2D2D;
    font-size: 15px;
    line-height: 1.7;
    scroll-behavior: smooth;
    box-sizing: border-box;
  }

  .preview-container.is-plain {
    padding: 24px 32px;
  }

  :global(.preview-container h1) {
    font-size: 28px;
    font-weight: 700;
    margin: 0 0 16px;
    padding-bottom: 8px;
    border-bottom: 1px solid #EBE8E0;
    color: #1A1A1A;
  }

  :global(.preview-container h2) {
    font-size: 22px;
    font-weight: 600;
    margin: 28px 0 12px;
    color: #1A1A1A;
  }

  :global(.preview-container h3) {
    font-size: 18px;
    font-weight: 600;
    margin: 24px 0 8px;
    color: #1A1A1A;
  }

  :global(.preview-container p) {
    margin: 0 0 12px;
  }

  :global(.preview-container a) {
    color: #4A6FA5;
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  :global(.preview-container a:hover) {
    color: #2D4F7A;
  }

  :global(.preview-container strong) {
    font-weight: 600;
    color: #1A1A1A;
  }

  :global(.preview-container em) {
    font-style: italic;
  }

  :global(.preview-container ul),
  :global(.preview-container ol) {
    margin: 0 0 12px;
    padding-left: 24px;
  }

  :global(.preview-container li) {
    margin-bottom: 4px;
  }

  :global(.preview-container li > ul),
  :global(.preview-container li > ol) {
    margin-bottom: 0;
  }

  :global(.preview-container blockquote) {
    margin: 0 0 12px;
    padding: 4px 16px;
    border-left: 2px solid #E6E2DB;
    font-style: italic;
    color: #6B6B6B;
  }

  :global(.preview-container blockquote p) {
    margin-bottom: 4px;
  }

  :global(.preview-container hr) {
    border: none;
    border-top: 1px solid #EBE8E0;
    margin: 24px 0;
  }

  :global(.preview-container pre) {
    margin: 0 0 16px;
    padding: 16px;
    background: #F3F0EA;
    border-radius: 6px;
    overflow-x: auto;
    font-size: 13px;
    line-height: 1.5;
  }

  :global(.preview-container pre code) {
    padding: 0;
    background: none;
    border-radius: 0;
    font-family: 'Cascadia Code', 'Fira Code', 'JetBrains Mono', Consolas, monospace;
  }

  :global(.preview-container code) {
    padding: 2px 6px;
    background: #F3F0EA;
    border-radius: 4px;
    font-size: 13px;
    font-family: 'Cascadia Code', 'Fira Code', 'JetBrains Mono', Consolas, monospace;
    color: #B85C5C;
  }

  :global(.preview-container table) {
    border-collapse: collapse;
    margin: 0 0 16px;
    width: 100%;
    font-size: 14px;
  }

  :global(.preview-container th),
  :global(.preview-container td) {
    border: 1px solid #EBE8E0;
    padding: 8px 12px;
    text-align: left;
  }

  :global(.preview-container th) {
    background: #F3F0EA;
    font-weight: 600;
  }

  :global(.preview-container img) {
    max-width: 100%;
    border-radius: 6px;
    margin: 8px 0;
  }

  :global(.preview-container .remote-image-alt) {
    display: inline-block;
    padding: 8px 12px;
    background: #F3F0EA;
    border-radius: 4px;
    font-style: italic;
    color: #B0B0B0;
    font-size: 13px;
  }

  :global(.preview-container .plain-text-preview) {
    margin: 0;
    padding: 0;
    background: none;
    border-radius: 0;
    white-space: pre-wrap;
    word-wrap: break-word;
    font-family: 'Cascadia Code', 'Fira Code', 'JetBrains Mono', Consolas, monospace;
    font-size: 14px;
    line-height: 1.6;
    color: #2D2D2D;
  }

  :global(.preview-container input[type="checkbox"]) {
    margin-right: 6px;
    pointer-events: none;
  }
</style>
```

### Task 4: Update Editor.svelte — expose content changes

**Files:**
- Modify: `src/lib/Editor.svelte`

- [ ] **Step 1: Add onContentChange callback**

Add to props:
```ts
onContentChange?: (content: string) => void;
```

Add to update listener:
```ts
if (update.docChanged) {
  const content = update.view.state.doc.toString();
  onContentChange?.(content);
  scheduleSave(update.view);
}
```

### Task 5: Update App.svelte — wire up preview modes

**Files:**
- Modify: `src/App.svelte`
- Modify: `src/main.ts` (to import highlight.js theme CSS)

- [ ] **Step 1: Add Preview import and state**

```ts
import Preview from './lib/Preview.svelte';
import { renderMarkdown } from './lib/markdown-renderer';

let editorContent = $state('');
```

- [ ] **Step 2: Add debounced content handler**

```ts
let previewTimer: ReturnType<typeof setTimeout> | null = null;

function handleContentChange(content: string) {
  editorContent = content;
}
```

- [ ] **Step 3: Add derived preview HTML**

```ts
let previewHtml = $derived(renderMarkdown(editorContent, getFileType()));
```

- [ ] **Step 4: Wire up onContentChange to Editor**

```svelte
<Editor
  path={selectedNote}
  mode={viewMode}
  fileType={getFileType()}
  onStateChange={(info) => editorState = info}
  onContentChange={handleContentChange}
/>
```

- [ ] **Step 5: Update editor-body for split/preview modes**

```svelte
<div class="editor-body" class:split={viewMode === 'split'}>
  {#if viewMode === 'preview'}
    <Preview html={previewHtml} fileType={getFileType()} />
  {:else if viewMode === 'split'}
    <div class="split-editor">
      <Editor ... />
    </div>
    <div class="split-preview">
      <Preview html={previewHtml} fileType={getFileType()} />
    </div>
  {:else}
    {#key selectedNote}
      <Editor ... />
    {/key}
  {/if}
</div>
```

- [ ] **Step 6: Add split mode CSS**

```css
.editor-body.split {
  display: flex;
  flex-direction: row;
}
.split-editor {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  border-right: 1px solid #EBE8E0;
}
.split-preview {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}
```

### Task 6: Import highlight.js theme CSS

**Files:**
- Modify: `src/main.ts`

- [ ] **Step 1: Add highlight.js theme import**

```ts
import 'highlight.js/styles/github.css';
```

### Task 7: Run tests

- [ ] **Step 1: Run tests**

Run: `npm test`
Expected: all tests pass

### Task 8: Commit

- [ ] **Step 1: Commit**

```bash
git add -A
git commit -m "feat: add markdown preview with split/preview modes"
```
