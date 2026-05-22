import { listen } from '@tauri-apps/api/event';
import { invoke } from '@tauri-apps/api/core';

const SAFE_WINDOW_MS = 500;

export type ConflictChoice = 'reload' | 'keep';

export interface FileConflictWatcher {
  watch: (path: string, getCurrentContent: () => string) => Promise<void>;
  markSafe: () => void;
  unwatch: () => void;
}

export function createFileConflictWatcher(
  onConflict: (path: string, resolve: (choice: ConflictChoice) => void) => void
): FileConflictWatcher {
  let currentPath: string | null = null;
  let unlisten: (() => void) | null = null;
  let safeTimer: ReturnType<typeof setTimeout> | null = null;
  let getCurrentContent: (() => string) | null = null;

  async function watch(path: string, contentGetter: () => string) {
    if (unlisten) {
      unlisten();
      unlisten = null;
    }
    currentPath = path;
    getCurrentContent = contentGetter;

    unlisten = await listen<{ path: string }>('file-changed', async (event) => {
      if (event.payload.path !== currentPath) return;
      if (safeTimer) return;

      try {
        const fileContent = await invoke<string>('read_local_file', { path: event.payload.path });
        const memoryContent = getCurrentContent?.() ?? '';

        if (fileContent === memoryContent) return;
      } catch (e) {
        return;
      }

      onConflict(event.payload.path, (choice) => {
        if (choice === 'reload') {
          window.dispatchEvent(new CustomEvent('sujian:force-reload', { detail: { path: event.payload.path } }));
        }
      });
    });

    try {
      await invoke('watch_file', { path });
    } catch (e) {
      console.error('Failed to start file watcher:', e);
    }
  }

  function markSafe() {
    if (safeTimer) clearTimeout(safeTimer);
    safeTimer = setTimeout(() => {
      safeTimer = null;
    }, SAFE_WINDOW_MS);
  }

  function unwatch() {
    if (safeTimer) clearTimeout(safeTimer);
    safeTimer = null;
    if (unlisten) {
      unlisten();
      unlisten = null;
    }
    currentPath = null;
    getCurrentContent = null;
  }

  return { watch, markSafe, unwatch };
}
