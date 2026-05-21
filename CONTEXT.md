# 素简 (SuJian)

A lightweight local-first text editor for `.txt` and `.md` files with a warm, paper-like visual design.

## Language

**Note**:
A single text unit managed by SuJian, either `.txt` or `.md`. Notes are the atomic unit of the user's work. The term "file" is reserved for the OS-level concept (path, encoding, byte size).
_Avoid_: File (when referring to a note), document

**Workspace**:
The designated root directory containing notes that SuJian manages. Notes created inside SuJian ("新建笔记") are placed here. The sidebar lists all `.txt`/`.md` files under this directory.
_Avoid_: Root folder, notebook

**External Note**:
A `.txt` or `.md` file opened from outside the workspace. SuJian saves it back to its original path — the workspace does not own it. External notes appear in the sidebar under a separate "打开的文件" section during the current session only.

**Import**:
The action of copying an external `.md` or `.txt` file into the workspace. Distinguished from "open" — importing creates a workspace-owned copy; opening edits the file in place.

**Delete (workspace note)**:
Removes a workspace note from disk (to recycle bin). Available via right-click context menu.

**Dismiss (external note)**:
Removes an external note from the sidebar without touching the source file. Available via right-click context menu.

**Rename**:
Changes a workspace note's filename. Only applicable to workspace notes. Accessible via right-click context menu or slow-double-click on the title.

**Markdown note**:
A note with a `.md` extension. Supports full CommonMark spec plus: code blocks with syntax highlighting, task lists, Mermaid diagrams, and LaTeX math (via KaTeX). Provides three view modes: edit (full-screen source), split (split: source left, live preview right — the default), and preview (full-screen rendered). Images with local file paths are embedded in the preview; remote image URLs degrade to alt text — SuJian makes no network requests. No formatting toolbar; users type Markdown syntax directly.
_Avoid_: MD file

**Plain-text note**:
A note with a `.txt` extension. Treated as plain text with no formatting — always shown full-screen in a simple code editor view. Split/preview modes are unavailable.
_Avoid_: Text file

**Search**:
The sidebar search box filters the visible note list in real time, matching against both title and body content.

**New note**:
Creates a new untitled note in the workspace immediately and opens it for editing. A dropdown lets the user choose between Markdown (`.md`, default) and plain text (`.txt`). Auto-save writes to the workspace path without prompting.

**Sort order**:
Sidebar notes are ordered by last modified time, most recent first. Not configurable.

**Welcome note**:
A `欢迎使用素简.md` note automatically created in an empty workspace on first launch. Contains a brief introduction and usage tips.

**File watch**:
SuJian monitors the currently open note for external modifications. When detected, the user is prompted to reload or keep their version.

**Encoding**:
All notes are UTF-8. Non-UTF-8 files are rejected with a prompt asking the user to convert. No other encodings are supported.

**Session state**:
On restart, SuJian restores the last open note and the window position/size. Scroll position and cursor are not persisted.

**Drop to open**:
Dragging a `.txt`/`.md` file onto the editor area opens it (same as File > Open). Dragging onto the sidebar imports it (copies into the workspace).

**Keyboard shortcuts**:
`Ctrl+N` — new note. `Ctrl+S` — force save. `Ctrl+Tab` — cycle view modes (edit/split/preview, markdown only). CodeMirror handles undo/redo natively.
