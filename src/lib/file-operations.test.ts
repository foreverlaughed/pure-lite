import { describe, it, expect, beforeEach } from 'vitest';
import { getNoteExtension, getNoteDir, generateNoteName, formatFileSize } from './note-utils';
import { filterNotes, sortNotes } from './workspace';
import { loadSession, saveSession, saveWindowState, loadWindowState } from './session';
import type { NoteInfo } from './types';

describe('file operation compatibility - note naming', () => {
  it('detects .md extension', () => {
    expect(getNoteExtension('/workspace/notes/meeting.md')).toBe('.md');
    expect(getNoteExtension('C:\\notes\\meeting.md')).toBe('.md');
  });

  it('detects .txt extension', () => {
    expect(getNoteExtension('/workspace/notes/notes.txt')).toBe('.txt');
    expect(getNoteExtension('C:\\notes\\ideas.txt')).toBe('.txt');
  });

  it('generates unique note names without conflict', () => {
    expect(generateNoteName([], 'md')).toBe('未命名笔记.md');
    expect(generateNoteName([], 'txt')).toBe('未命名笔记.txt');
  });

  it('generates unique note names with conflict', () => {
    expect(generateNoteName(['未命名笔记.md'], 'md')).toBe('未命名笔记 1.md');
    expect(generateNoteName(['未命名笔记.md', '未命名笔记 1.md'], 'md')).toBe('未命名笔记 2.md');
  });

  it('extracts directory from path', () => {
    expect(getNoteDir('/workspace/notes/meeting.md')).toBe('/workspace/notes');
    expect(getNoteDir('C:\\notes\\meeting.md')).toBe('C:\\notes');
  });

  it('formats file sizes correctly', () => {
    expect(formatFileSize(0)).toBe('0 B');
    expect(formatFileSize(1024)).toBe('1.0 KB');
    expect(formatFileSize(1048576)).toBe('1.0 MB');
  });
});

describe('file operation compatibility - workspace operations', () => {
  const makeNote = (overrides: Partial<NoteInfo>): NoteInfo => ({
    path: '/test/note.md',
    name: 'note',
    content: '',
    modified_at: 1000,
    word_count: 0,
    first_line: '',
    ...overrides,
  });

  it('filters notes by name', () => {
    const notes = [makeNote({ name: 'project-plan.md' }), makeNote({ name: 'todo.txt' })];
    expect(filterNotes(notes, 'project')).toHaveLength(1);
  });

  it('filters notes by content', () => {
    const notes = [makeNote({ name: 'a', content: 'meeting agenda' }), makeNote({ name: 'b', content: 'shopping list' })];
    expect(filterNotes(notes, 'agenda')).toHaveLength(1);
  });

  it('sorts notes by modified date descending', () => {
    const notes = [
      makeNote({ name: 'old', modified_at: 100 }),
      makeNote({ name: 'recent', modified_at: 300 }),
      makeNote({ name: 'mid', modified_at: 200 }),
    ];
    const sorted = sortNotes(notes);
    expect(sorted.map(n => n.name)).toEqual(['recent', 'mid', 'old']);
  });

  it('returns all notes for empty search query', () => {
    const notes = [makeNote({ name: 'a' }), makeNote({ name: 'b' })];
    expect(filterNotes(notes, '')).toHaveLength(2);
  });

  it('is case-insensitive when filtering', () => {
    const notes = [makeNote({ name: 'Meeting Notes.md' })];
    expect(filterNotes(notes, 'meeting')).toHaveLength(1);
  });
});

describe('file operation compatibility - session persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('loads default session when nothing saved', () => {
    const session = loadSession();
    expect(session.lastNote).toBeNull();
    expect(session.workspacePath).toBeNull();
    expect(session.sidebarCollapsed).toBe(false);
  });

  it('persists and restores session data', () => {
    saveSession({ lastNote: '/workspace/note.md', workspacePath: '/workspace' });
    const loaded = loadSession();
    expect(loaded.lastNote).toBe('/workspace/note.md');
    expect(loaded.workspacePath).toBe('/workspace');
  });

  it('persists sidebar collapsed state', () => {
    saveSession({ sidebarCollapsed: true });
    const loaded = loadSession();
    expect(loaded.sidebarCollapsed).toBe(true);
  });

  it('handles corrupt session data gracefully', () => {
    localStorage.setItem('sujian-session', 'invalid json');
    const session = loadSession();
    expect(session.lastNote).toBeNull();
    expect(session.workspacePath).toBeNull();
  });

  it('saves and loads window state', () => {
    saveWindowState({ x: 100, y: 200, width: 800, height: 600 });
    const state = loadWindowState();
    expect(state).toEqual({ x: 100, y: 200, width: 800, height: 600 });
  });

  it('returns null for window state when no coordinates saved', () => {
    localStorage.setItem('sujian-session', JSON.stringify({ lastNote: '/workspace/note.md' }));
    expect(loadWindowState()).toBeNull();
  });
});
