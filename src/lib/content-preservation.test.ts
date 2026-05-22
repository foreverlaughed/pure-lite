import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

describe('content preservation across mode switches', () => {
  it('Editor component accepts content prop', () => {
    const source = readFileSync(resolve(__dirname, 'Editor.svelte'), 'utf-8');
    expect(source).toContain('content?: string;');
  });

  it('WysiwygEditor component accepts content prop', () => {
    const source = readFileSync(resolve(__dirname, 'WysiwygEditor.svelte'), 'utf-8');
    expect(source).toContain('content?: string;');
  });

  it('App.svelte passes latestContent to editors', () => {
    const source = readFileSync(resolve(__dirname, '..', 'App.svelte'), 'utf-8');
    expect(source).toMatch(/content=\{latestContent\}/);
  });

  it('Editor onMount uses initialContent when prop provided', () => {
    const source = readFileSync(resolve(__dirname, 'Editor.svelte'), 'utf-8');
    expect(source).toContain('initialContent');
  });
});
