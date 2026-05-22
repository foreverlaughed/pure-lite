import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createFileConflictWatcher, type ConflictChoice } from './file-conflict';

vi.mock('@tauri-apps/api/event', () => ({
  listen: vi.fn().mockResolvedValue(vi.fn()),
}));

vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn().mockResolvedValue(undefined),
}));

describe('createFileConflictWatcher', () => {
  let onConflict: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    onConflict = vi.fn();
  });

  it('returns watcher with watch, markSafe, unwatch', () => {
    const watcher = createFileConflictWatcher(onConflict as (path: string, resolve: (choice: ConflictChoice) => void) => void);
    expect(watcher).toHaveProperty('watch');
    expect(watcher).toHaveProperty('markSafe');
    expect(watcher).toHaveProperty('unwatch');
  });

  it('watch calls invoke and listen', async () => {
    const watcher = createFileConflictWatcher(onConflict as (path: string, resolve: (choice: ConflictChoice) => void) => void);
    await watcher.watch('/workspace/note.md', () => '');
    const { invoke } = await import('@tauri-apps/api/core');
    const { listen } = await import('@tauri-apps/api/event');
    expect(invoke).toHaveBeenCalledWith('watch_file', { path: '/workspace/note.md' });
    expect(listen).toHaveBeenCalledWith('file-changed', expect.any(Function));
  });

  it('markSafe does not cause error when no timer active', () => {
    const watcher = createFileConflictWatcher(onConflict as (path: string, resolve: (choice: ConflictChoice) => void) => void);
    expect(() => watcher.markSafe()).not.toThrow();
  });

  it('does not call onConflict when file content matches memory content', async () => {
    const { invoke } = await import('@tauri-apps/api/core');
    const { listen } = await import('@tauri-apps/api/event');
    const memoryContent = 'same content';
    vi.mocked(invoke).mockImplementation(async (cmd: string) => {
      if (cmd === 'read_local_file') return memoryContent;
      return undefined;
    });
    const watcher = createFileConflictWatcher(onConflict as any);
    await watcher.watch('/workspace/note.md', () => memoryContent);
    const listener = vi.mocked(listen).mock.calls[0][1] as (event: any) => Promise<void>;
    await listener({ payload: { path: '/workspace/note.md' } });
    expect(onConflict).not.toHaveBeenCalled();
  });

  it('unwatch does not cause error when not watching', () => {
    const watcher = createFileConflictWatcher(onConflict as (path: string, resolve: (choice: ConflictChoice) => void) => void);
    expect(() => watcher.unwatch()).not.toThrow();
  });
});
