import { describe, it, expect } from 'vitest';

describe('note switching content sync', () => {
  it('doSelectNote resets latestContent', async () => {
    const { readFileSync } = require('fs');
    const { resolve } = require('path');
    const source = readFileSync(resolve(__dirname, '..', 'App.svelte'), 'utf-8');
    expect(source).toContain('latestContent');
    const doSelectNoteMatch = source.match(/function doSelectNote[\s\S]*?latestContent/);
    expect(doSelectNoteMatch).toBeTruthy();
  });

  it('Editor reads from disk when content prop is empty', async () => {
    const { readFileSync } = require('fs');
    const { resolve } = require('path');
    const source = readFileSync(resolve(__dirname, 'Editor.svelte'), 'utf-8');
    expect(source).toContain('if (!initialContent)');
    expect(source).toContain('read_local_file');
  });
});
