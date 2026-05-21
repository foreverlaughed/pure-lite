Status: ready-for-agent

## What to build

Add Markdown syntax highlighting to CodeMirror 6 when editing `.md` notes. Build the header bar with the three-mode switcher (编辑 / 分栏 / 预览). The switcher shows all three buttons for `.md` notes, but for `.txt` notes the 分栏 and 预览 buttons are disabled. The "编辑" mode (default for `.txt`) shows a full-screen CodeMirror view. Implement the "编辑" mode for `.md` — full-screen source editing with Markdown syntax highlighting.

## Acceptance criteria

- [ ] `.md` file loads CodeMirror with Markdown syntax highlighting plugin
- [ ] Header shows the three-mode switcher with correct styling (capsule shape, `bg-[#F0ECE5]`, active button white with shadow)
- [ ] `.txt` file: 分栏/预览 buttons are visually disabled
- [ ] `.md` file: clicking 编辑 shows full-screen CodeMirror with Markdown highlighting
- [ ] Switching modes emits a "view-mode-changed" event (preview integration later)

## Blocked by

- 04-new-note-text-editor
