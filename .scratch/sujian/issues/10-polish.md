Status: ready-for-agent

## What to build

Final integration and UX polish layer. Implements:

**Drag & drop**: dragging `.txt`/`.md` files onto the editor area opens them (like File > Open). Dragging onto the sidebar area imports them (copies into workspace).

**Keyboard shortcuts**: `Ctrl+N` new note, `Ctrl+S` force save, `Ctrl+Tab` cycle view modes (edit/split/preview, markdown only).

**Session persistence**: remember the last open note path and window position/size. Restore on next launch. Persist to a local config file.

**File conflict detection**: when the currently open note is modified externally, show a prompt asking the user to reload or keep their version. Works via the file watcher backend (slice 02).

## Acceptance criteria

- [ ] Drag `.txt`/`.md` onto editor area: opens the file
- [ ] Drag `.txt`/`.md` onto sidebar: imports to workspace
- [ ] `Ctrl+N` creates new note
- [ ] `Ctrl+S` forces an immediate save
- [ ] `Ctrl+Tab` cycles edit/split/preview for `.md` notes
- [ ] Closing and reopening SuJian restores the last open note and window position
- [ ] External file modification triggers a prompt with "重新加载" and "保留我的版本" options
- [ ] All UI polish matches the warm paper-like spec (colors, borders, fonts)

## Blocked by

- 04-new-note-text-editor
- 08-external-files-import
