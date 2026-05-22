Status: ready-for-agent

## What to build

重构 `TitleBar.svelte` 布局，添加左侧操作图标按钮组、中间动态标题、右侧设置按钮。使用 Lucide Svelte 图标库。

布局：`[收起/展开侧边栏] [撤销] [保存] [删除]    素简 — {文件名}    [设置] [—][□][×]`

## Acceptance criteria

- [ ] 安装 `lucide-svelte` 依赖
- [ ] 标题栏左侧显示：收起/展开侧边栏按钮、撤销按钮、保存按钮、删除按钮
- [ ] 标题栏中间动态显示"素简 — {当前笔记文件名}"
- [ ] 无笔记打开时显示"素简"
- [ ] 有未保存更改时文件名前显示 `*`
- [ ] 标题栏右侧显示设置按钮（在最小化按钮左侧）
- [ ] 所有按钮使用 Lucide 图标，尺寸 16x16
- [ ] 所有按钮鼠标悬浮时显示 tooltip（功能提示）
- [ ] 标题文字垂直居中
- [ ] 标题区域可拖动窗口（不与按钮冲突）

## Implementation notes

- 安装：`npm install lucide-svelte`
- 图标：`PanelLeftClose`/`PanelLeftOpen`（侧边栏）、`Undo2`（撤销）、`Save`（保存）、`Trash2`（删除）、`Settings`（设置）
- 新增 Props：`selectedNote`, `isSidebarCollapsed`, `onToggleSidebar`, `onUndo`, `onSave`, `onDelete`, `onOpenSettings`
- 动态标题逻辑：根据 `selectedNote` 和 `isSaved` 状态生成标题文字
- 拖动区域使用 `data-tauri-drag-region`，按钮区域排除拖动

## Blocked by

- 01-fix-window-controls
