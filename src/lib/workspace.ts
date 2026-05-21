import type { NoteInfo } from './types';

export function filterNotes(notes: NoteInfo[], query: string): NoteInfo[] {
  if (!query.trim()) return notes;
  const q = query.toLowerCase();
  return notes.filter(
    (n) =>
      n.name.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q)
  );
}

export function sortNotes(notes: NoteInfo[]): NoteInfo[] {
  return [...notes].sort((a, b) => b.modified_at - a.modified_at);
}
