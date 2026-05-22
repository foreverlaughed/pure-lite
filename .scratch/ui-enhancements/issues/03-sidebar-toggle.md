Status: ready-for-agent

## What to build

实现侧边栏收起/展开功能。点击标题栏按钮或使用快捷键切换侧边栏显示状态，收起后编辑器扩展至全宽，有平滑动画过渡。

## Acceptance criteria

- [ ] 标题栏收起/展开按钮图标根据状态切换（`PanelLeftClose`/`PanelLeftOpen`）
- [ ] 点击按钮切换侧边栏显示/隐藏
- [ ] 收起时侧边栏完全消失，编辑器扩展至全宽
- [ ] 展开时侧边栏恢复 240px 宽度
- [ ] 过渡动画平滑（200ms）
- [ ] 侧边栏状态保存到 session，重启后恢复
- [ ] 无笔记打开时按钮仍可用（切换侧边栏）

## Implementation notes

- `App.svelte` 添加 `isSidebarCollapsed` 状态
- `session.ts` 的 `SessionData` 接口添加 `sidebarCollapsed?: boolean`
- `Sidebar.svelte` 添加 CSS 过渡：`transition: width 0.2s ease, min-width 0.2s ease`
- 收起时设置 `width: 0; min-width: 0; overflow: hidden; border-right: none`
- `TitleBar.svelte` 接收 `isSidebarCollapsed` 和 `onToggleSidebar` props
- `App.svelte` 的 `handleKeydown` 添加 `Ctrl+B` 快捷键切换侧边栏

## Blocked by

- 02-redesign-titlebar
