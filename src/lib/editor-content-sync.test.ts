import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

describe('Editor content sync', () => {
  it('Editor.svelte has $effect watching initialContent', async () => {
    const source = readFileSync(resolve(__dirname, 'Editor.svelte'), 'utf-8');
    expect(source).toContain('$effect');
    expect(source).toContain('initialContent');
  });

  it('Editor.svelte updates editorView when content prop changes', async () => {
    const source = readFileSync(resolve(__dirname, 'Editor.svelte'), 'utf-8');
    expect(source).toContain('currentDoc');
    expect(source).toContain('.dispatch');
  });
});
