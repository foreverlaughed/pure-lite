# Issue 02: 编辑区内边距

## Status: ready-for-agent

## What to build

为编辑区内容添加均匀内边距（16-24px），让文字不贴边，提升阅读体验。

## Acceptance criteria

- [ ] 编辑区内容四周有 20px 均匀内边距（可通过 CSS 变量 `--editor-padding` 调整）
- [ ] 内边距在分栏模式（左源码右预览）下正确应用
- [ ] 内边距在全屏编辑模式下正确应用
- [ ] 预览模式下不受影响
- [ ] 行号区域不受内边距影响（仅编辑内容区）

## 技术要点

- 修改 `Editor.svelte` 的 `EditorView.theme`，为 `.cm-content` 添加 padding
- 在 `app.css` 中定义 `--editor-padding: 20px` 变量
- 确保 padding 不影响行号区域的对齐

## Blocked by

None - can start immediately
