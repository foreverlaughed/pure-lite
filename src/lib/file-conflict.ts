import { listen } from '@tauri-apps/api/event';
import { invoke } from '@tauri-apps/api/core';

export type ConflictChoice = 'reload' | 'keep';

export interface FileConflictWatcher {
  watch: (path: string) => Promise<void>;
  markSafe: () => void;
  unwatch: () => void;
}

export function createFileConflictWatcher(
  onConflict: (path: string, resolve: (choice: ConflictChoice) => void) => void
): FileConflictWatcher {
  let currentPath: string | null = null;
  let unlisten: (() => void) | null = null;
  let safeTimer: ReturnType<typeof setTimeout> | null = null;

  async function watch(path: string) {
    if (unlisten) {
      unlisten();
      unlisten = null;
    }
    currentPath = path;

    unlisten = await listen<{ path: string }>('file-changed', (event) => {
      if (event.payload.path !== currentPath) return;
      if (safeTimer) return;
      onConflict(event.payload.path, (choice) => {
        if (choice === 'reload') {
          window.dispatchEvent(new CustomEvent('sujian:force-reload', { detail: { path } }));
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
    }, 500);
  }

  function unwatch() {
    if (safeTimer) clearTimeout(safeTimer);
    safeTimer = null;
    if (unlisten) {
      unlisten();
      unlisten = null;
    }
    currentPath = null;
  }

  return { watch, markSafe, unwatch };
}
