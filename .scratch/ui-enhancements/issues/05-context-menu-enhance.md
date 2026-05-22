Status: ready-for-agent

## What to build

增强侧边栏右键菜单，为工作区笔记添加"导出"选项，为删除操作添加确认对话框。

## Acceptance criteria

- [ ] 工作区笔记右键菜单包含"导出"选项
- [ ] 点击"导出"弹出系统保存对话框，选择保存路径
- [ ] 导出 `.md` 笔记时直接复制到目标位置
- [ ] 导出 `.txt` 笔记时弹出选项：复制原文件或转为 Markdown 格式
- [ ] 删除操作使用 Tauri `ask()` API 弹出确认对话框
- [ ] 确认对话框显示"确定删除「{文件名}」吗？"
- [ ] 用户确认后执行删除，取消则不执行
- [ ] 外部笔记的右键菜单保持不变（导入到工作区、从列表移除）

## Implementation notes

- `Sidebar.svelte` 的 `handleContextMenu` 添加 `onExport` 回调
- `ContextMenu.svelte` 的 `MenuItem` 接口可扩展支持分隔线（可选）
- 导出逻辑：使用 Tauri `show_save_dialog` 获取目标路径，然后 `copy_file` 复制
- `.txt` 文件转 Markdown 格式：仅添加 `.md` 扩展名（内容不变）
- 删除确认：使用 `@tauri-apps/plugin-dialog` 的 `ask()` API
- 需要在 `tauri.conf.json` 的 capabilities 中添加 dialog 权限

## Blocked by

- 02-redesign-titlebar
