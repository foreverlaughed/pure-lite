Status: ready-for-agent

## What to build

New note button in the sidebar header with a small dropdown to choose Markdown (`.md`, default) or plain text (`.txt`). Creates the file in the workspace immediately and opens it. Integrate CodeMirror 6 for plain-text editing: loading file content, editing, and auto-saving. Auto-save triggers 1.5 seconds after the user stops typing (debounced `docChanged` event). If the file path exists, saves silently via the Rust backend. Bottom status bar shows: `Ln [line] · 模式`, `UTF-8 · [file size]`.

## Acceptance criteria

- [ ] "新建笔记" button with dropdown: "新建 Markdown" / "新建纯文本"
- [ ] New file created in workspace with auto-generated name (e.g. `未命名笔记.md`) and immediately opened
- [ ] CodeMirror 6 loads and displays existing `.txt` file content
- [ ] Editing triggers auto-save after 1.5s of inactivity
- [ ] Status bar shows current line number, mode, encoding (UTF-8), and file size
- [ ] Sidebar updates to show new note immediately

## Blocked by

- 03-workspace-sidebar
