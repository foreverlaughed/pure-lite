Status: ready-for-agent

## What to build

新建 `EditorInfoBar.svelte` 组件，显示在编辑器顶部。显示当前笔记的文件名、最后保存时间、纯文本字数、已保存/未保存状态。

## Acceptance criteria

- [ ] 有笔记打开时显示笔记文件名（不含扩展名）
- [ ] 无笔记打开时显示"无标题笔记"（placeholder）
- [ ] 显示最后保存时间（如"14:30 保存"）
- [ ] 显示纯文本字数（去掉 Markdown 语法标记）
- [ ] 显示"已保存"或"未保存"状态
- [ ] 文件名可点击进入重命名模式（与侧边栏双击重命名一致）
- [ ] 重命名完成后更新显示
- [ ] 信息栏样式与现有 UI 一致（暖色调纸质感）

## Implementation notes

- 新建 `EditorInfoBar.svelte` 组件
- Props：`notePath`, `noteName`, `lastSaveTime`, `wordCount`, `isSaved`, `onRename`
- 字数统计函数：去掉 Markdown 标记（`#`, `*`, `-`, `[]()` 等），统计纯文本词数
- 保存时间格式：`HH:MM 保存`（24 小时制）
- 文件名点击后切换为输入框，Enter 确认，Escape 取消
- 样式：`padding: 8px 16px; border-bottom: 1px solid #EBE8E0; background: #FAF8F4`
- 替换现有 `editor-header` 中的 `ViewModeSwitcher` 位置，或将 `ViewModeSwitcher` 移到信息栏右侧

## Blocked by

- 02-redesign-titlebar
