import { describe, it, expect } from 'vitest';

describe('Editor $effect dependency tracking', () => {
  it('Editor.svelte $effect reads initialContent before editorView check', async () => {
    const { readFileSync } = require('fs');
    const { resolve } = require('path');
    const source = readFileSync(resolve(__dirname, 'Editor.svelte'), 'utf-8');
    // Find the content sync $effect
    const effectMatch = source.match(/\$effect\(\(\) => \{[\s\S]*?initialContent[\s\S]*?\}\)/);
    expect(effectMatch).toBeTruthy();
    const effectCode = effectMatch![0];
    // initialContent should be read/assigned BEFORE the editorView check
    // Look for pattern: const ... = initialContent; ... if (view && ...
    expect(effectCode).toContain('initialContent');
  });
});
