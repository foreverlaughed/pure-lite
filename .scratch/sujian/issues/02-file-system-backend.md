Status: ready-for-agent

## What to build

Implement the Rust backend (Tauri commands) for all file system operations:

- `read_local_file(path)` — reads a file as UTF-8 string
- `write_local_file(path, content)` — writes content to a file
- `show_save_dialog()` — opens system native file dialog, filters to `.txt`/`.md`
- `scan_workspace(dir)` — lists all `.txt`/`.md` files under a directory (non-recursive)
- `watch_file(path)` — sets up a file system watcher that emits change events to the frontend
- `delete_file(path)` — moves file to system recycle bin
- `rename_file(old_path, new_path)` — renames/moves a file
- `copy_file(src, dest)` — copies a file to a new location

Each command must handle errors gracefully (file not found, permission denied, non-UTF-8 content) and return typed error messages to the frontend.

## Acceptance criteria

- [ ] All Tauri commands return correct results when called from frontend
- [ ] `read_local_file` rejects non-UTF-8 files with a clear error message
- [ ] `watch_file` emits an event when the watched file changes externally
- [ ] Error cases (missing file, no permission) return typed errors, not panics
- [ ] Unit tests cover all commands using temporary directories

## Blocked by

- 01-project-scaffold
