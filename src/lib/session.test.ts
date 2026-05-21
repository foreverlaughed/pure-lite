import { describe, it, expect, beforeEach } from 'vitest';
import { loadSession, saveSession, saveWindowState, loadWindowState } from './session';

beforeEach(() => {
  localStorage.clear();
});

describe('loadSession', () => {
  it('returns defaults when no session saved', () => {
    const session = loadSession();
    expect(session.lastNote).toBeNull();
    expect(session.workspacePath).toBeNull();
  });

  it('returns saved session data', () => {
    localStorage.setItem('sujian-session', JSON.stringify({
      lastNote: '/workspace/note.md',
      workspacePath: '/workspace',
    }));
    const session = loadSession();
    expect(session.lastNote).toBe('/workspace/note.md');
    expect(session.workspacePath).toBe('/workspace');
  });

  it('returns defaults on invalid JSON', () => {
    localStorage.setItem('sujian-session', 'not-json');
    const session = loadSession();
    expect(session.lastNote).toBeNull();
    expect(session.workspacePath).toBeNull();
  });

  it('handles partial data gracefully', () => {
    localStorage.setItem('sujian-session', JSON.stringify({ lastNote: '/workspace/note.md' }));
    const session = loadSession();
    expect(session.lastNote).toBe('/workspace/note.md');
    expect(session.workspacePath).toBeNull();
  });
});

describe('saveSession', () => {
  it('persists session data', () => {
    saveSession({ lastNote: '/workspace/note.md', workspacePath: '/workspace' });
    const raw = localStorage.getItem('sujian-session');
    expect(raw).toBeTruthy();
    const data = JSON.parse(raw!);
    expect(data.lastNote).toBe('/workspace/note.md');
    expect(data.workspacePath).toBe('/workspace');
  });

  it('merges with existing data', () => {
    saveSession({ lastNote: '/workspace/note.md', workspacePath: '/workspace' });
    const session = loadSession();
    expect(session.lastNote).toBe('/workspace/note.md');
    expect(session.workspacePath).toBe('/workspace');
  });
});

describe('window state', () => {
  it('saves and loads window state', () => {
    saveWindowState({ x: 100, y: 200, width: 800, height: 600 });
    const state = loadWindowState();
    expect(state).toEqual({ x: 100, y: 200, width: 800, height: 600 });
  });

  it('returns null when no window state', () => {
    expect(loadWindowState()).toBeNull();
  });

  it('ignores partial window data', () => {
    localStorage.setItem('sujian-session', JSON.stringify({ x: 100, y: 200 }));
    expect(loadWindowState()).toBeNull();
  });
});
