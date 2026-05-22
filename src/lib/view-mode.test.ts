import { describe, it, expect } from 'vitest';
import { getAvailableModes, getDefaultMode, isModeAvailable, getModeLabel } from './view-mode';

describe('getAvailableModes', () => {
  it('returns all four modes for markdown', () => {
    expect(getAvailableModes('md')).toEqual(['edit', 'split', 'preview', 'wysiwyg']);
  });

  it('returns only edit for plain text', () => {
    expect(getAvailableModes('txt')).toEqual(['edit']);
  });
});

describe('getDefaultMode', () => {
  it('returns edit for markdown', () => {
    expect(getDefaultMode('md')).toBe('edit');
  });

  it('returns edit for plain text', () => {
    expect(getDefaultMode('txt')).toBe('edit');
  });
});

describe('isModeAvailable', () => {
  it('all modes available for markdown', () => {
    expect(isModeAvailable('edit', 'md')).toBe(true);
    expect(isModeAvailable('split', 'md')).toBe(true);
    expect(isModeAvailable('preview', 'md')).toBe(true);
    expect(isModeAvailable('wysiwyg', 'md')).toBe(true);
  });

  it('only edit available for plain text', () => {
    expect(isModeAvailable('edit', 'txt')).toBe(true);
    expect(isModeAvailable('split', 'txt')).toBe(false);
    expect(isModeAvailable('preview', 'txt')).toBe(false);
    expect(isModeAvailable('wysiwyg', 'txt')).toBe(false);
  });
});

describe('getModeLabel', () => {
  it('returns Chinese labels', () => {
    expect(getModeLabel('edit')).toBe('编辑');
    expect(getModeLabel('split')).toBe('分栏');
    expect(getModeLabel('preview')).toBe('预览');
    expect(getModeLabel('wysiwyg')).toBe('Typora模式');
  });
});
