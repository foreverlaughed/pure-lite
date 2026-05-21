Status: ready-for-agent

## What to build

Allow opening `.txt`/`.md` files from outside the workspace via the system file dialog (or drag-and-drop — drag-and-drop is handled in slice 10). When opened, the file appears in the sidebar under a separate "打开的文件" section. Saving writes back to the original path (not the workspace). Clicking "导入" on an external file copies it into the workspace. "导入" button in the sidebar header copies a file from anywhere into the workspace. Dismissing (right-click "从列表移除") removes an external file from the sidebar without touching the source file.

## Acceptance criteria

- [ ] "导入 Markdown" button opens system file dialog filtered to `.txt`/`.md`
- [ ] Opened external file appears in sidebar under "打开的文件" section
- [ ] Editing an external file saves to its original path
- [ ] Right-click "导入" on an external note copies it into the workspace
- [ ] Right-click "从列表移除" on an external note removes it from sidebar only
- [ ] Section divider visually separates "笔记" and "打开的文件"

## Blocked by

- 03-workspace-sidebar
