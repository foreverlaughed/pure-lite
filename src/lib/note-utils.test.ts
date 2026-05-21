import { describe, it, expect } from 'vitest';
import { generateNoteName, formatFileSize, getNoteExtension, getNoteDir } from './note-utils';

describe('generateNoteName', () => {
  it('returns base name when no conflict', () => {
    expect(generateNoteName([], 'md')).toBe('未命名笔记.md');
    expect(generateNoteName([], 'txt')).toBe('未命名笔记.txt');
  });

  it('returns base name when existing has different type', () => {
    expect(generateNoteName(['未命名笔记.md'], 'txt')).toBe('未命名笔记.txt');
    expect(generateNoteName(['未命名笔记.txt'], 'md')).toBe('未命名笔记.md');
  });

  it('appends number when base name exists', () => {
    expect(generateNoteName(['未命名笔记.md'], 'md')).toBe('未命名笔记 1.md');
  });

  it('increments number until unique', () => {
    const existing = ['未命名笔记.md', '未命名笔记 1.md', '未命名笔记 2.md'];
    expect(generateNoteName(existing, 'md')).toBe('未命名笔记 3.md');
  });

  it('handles mixed types independently', () => {
    const existing = ['未命名笔记.txt', '未命名笔记 1.txt', '未命名笔记.md'];
    expect(generateNoteName(existing, 'md')).toBe('未命名笔记 1.md');
  });
});

describe('getNoteExtension', () => {
  it('returns .md for markdown path', () => {
    expect(getNoteExtension('/path/to/note.md')).toBe('.md');
    expect(getNoteExtension('C:\\notes\\test.md')).toBe('.md');
  });

  it('returns .txt for text path', () => {
    expect(getNoteExtension('/path/to/note.txt')).toBe('.txt');
    expect(getNoteExtension('C:\\notes\\test.txt')).toBe('.txt');
  });
});

describe('getNoteDir', () => {
  it('extracts directory from unix-style path', () => {
    expect(getNoteDir('/path/to/note.md')).toBe('/path/to');
  });

  it('extracts directory from windows-style path', () => {
    expect(getNoteDir('C:\\notes\\test.txt')).toBe('C:\\notes');
  });

  it('handles mixed separators', () => {
    expect(getNoteDir('/path\\to\\note.md')).toBe('/path\\to');
  });

  it('returns empty for root-level file', () => {
    expect(getNoteDir('note.md')).toBe('');
  });
});

describe('formatFileSize', () => {
  it('formats bytes', () => {
    expect(formatFileSize(0)).toBe('0 B');
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1023)).toBe('1023 B');
  });

  it('formats kilobytes', () => {
    expect(formatFileSize(1024)).toBe('1.0 KB');
    expect(formatFileSize(1536)).toBe('1.5 KB');
  });

  it('formats megabytes', () => {
    expect(formatFileSize(1048576)).toBe('1.0 MB');
    expect(formatFileSize(1572864)).toBe('1.5 MB');
  });
});
