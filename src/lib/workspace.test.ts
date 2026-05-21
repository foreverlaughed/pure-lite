import { describe, it, expect } from 'vitest';
import { filterNotes, sortNotes } from './workspace';
import type { NoteInfo } from './types';

function makeNote(overrides: Partial<NoteInfo>): NoteInfo {
  return {
    path: '/test/note.md',
    name: 'note',
    content: '',
    modified_at: 1000,
    word_count: 0,
    first_line: '',
    ...overrides,
  };
}

describe('isExternalNote', () => {
  it('returns true when NoteInfo has isExternal set', () => {
    const note = makeNote({ isExternal: true });
    expect(note.isExternal).toBe(true);
  });

  it('returns false when NoteInfo does not have isExternal', () => {
    const note = makeNote({});
    expect(note.isExternal).toBeUndefined();
  });
});

describe('filterNotes', () => {
  it('returns all notes when query is empty', () => {
    const notes = [makeNote({ name: 'a' }), makeNote({ name: 'b' })];
    expect(filterNotes(notes, '')).toHaveLength(2);
  });

  it('returns all notes when query is whitespace', () => {
    const notes = [makeNote({ name: 'a' }), makeNote({ name: 'b' })];
    expect(filterNotes(notes, '   ')).toHaveLength(2);
  });

  it('filters by title', () => {
    const notes = [
      makeNote({ name: 'meeting-notes' }),
      makeNote({ name: 'todo-list' }),
    ];
    const result = filterNotes(notes, 'meeting');
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('meeting-notes');
  });

  it('filters by content', () => {
    const notes = [
      makeNote({ name: 'a', content: 'project meeting agenda' }),
      makeNote({ name: 'b', content: 'grocery shopping list' }),
    ];
    const result = filterNotes(notes, 'meeting');
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('a');
  });

  it('matches title and content simultaneously', () => {
    const notes = [
      makeNote({ name: 'meeting', content: 'notes from standup' }),
      makeNote({ name: 'grocery', content: 'meeting friends for dinner' }),
      makeNote({ name: 'other', content: 'random stuff' }),
    ];
    expect(filterNotes(notes, 'meeting')).toHaveLength(2);
  });

  it('is case-insensitive', () => {
    const notes = [makeNote({ name: 'Meeting Notes' })];
    expect(filterNotes(notes, 'meeting')).toHaveLength(1);
  });

  it('returns empty array when nothing matches', () => {
    const notes = [makeNote({ name: 'alpha' }), makeNote({ name: 'beta' })];
    expect(filterNotes(notes, 'gamma')).toHaveLength(0);
  });

  it('filters external notes by name and content', () => {
    const notes = [
      makeNote({ name: 'external-todo', content: 'shopping list', isExternal: true }),
      makeNote({ name: 'external-notes', content: 'meeting notes', isExternal: true }),
    ];
    expect(filterNotes(notes, 'todo')).toHaveLength(1);
    expect(filterNotes(notes, 'meeting')).toHaveLength(1);
    expect(filterNotes(notes, 'shopping')).toHaveLength(1);
  });
});

describe('sortNotes', () => {
  it('sorts by modified_at descending', () => {
    const notes = [
      makeNote({ name: 'old', modified_at: 100 }),
      makeNote({ name: 'newest', modified_at: 300 }),
      makeNote({ name: 'mid', modified_at: 200 }),
    ];
    const sorted = sortNotes(notes);
    expect(sorted.map((n) => n.name)).toEqual(['newest', 'mid', 'old']);
  });

  it('does not mutate the original array', () => {
    const notes = [
      makeNote({ name: 'b', modified_at: 200 }),
      makeNote({ name: 'a', modified_at: 100 }),
    ];
    const sorted = sortNotes(notes);
    expect(sorted).not.toBe(notes);
    expect(notes[0].name).toBe('b');
  });
});
