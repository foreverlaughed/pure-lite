## Parent

`.scratch/typora-mode-fixes/PRD.md`

## What to build

修复Typora模式与编辑模式切换时内容丢失的问题。

**根因**：`Editor.svelte` 和 `WysiwygEditor.svelte` 是两个独立的CodeMirror实例，各自在挂载时从磁盘 `invoke('read_local_file')` 读取内容。切换模式时组件被销毁重建，未保存的编辑丢失。

**方案**：复用 `App.svelte` 中已有的 `latestContent` 变量作为模式切换时的内容源。

具体改动：
1. `Editor.svelte` 新增 `content: string` prop，`onMount` 时用此 prop 初始化CodeMirror，不再调用 `invoke('read_local_file')`
2. `WysiwygEditor.svelte` 新增 `content: string` prop，同上
3. `App.svelte` 传递 `latestContent` 给两个编辑器组件

## Acceptance criteria

- [ ] 从编辑模式切换到Typora模式，正在编辑的内容保持不变
- [ ] 从Typora模式切换到编辑模式，正在编辑的内容保持不变
- [ ] 从编辑模式切换到预览模式，再切回编辑模式，内容保持不变
- [ ] 从Typora模式切换到分栏模式，再切回Typora模式，内容保持不变
- [ ] 未保存的内容在模式切换后仍然保留
- [ ] 保存操作同时写入磁盘并更新 `lastSavedContent`

## Blocked by

None - can start immediately
