Status: ready-for-agent

## What to build

最终集成和验证所有 UI 增强功能，确保各模块协同工作，修复集成过程中的问题。

## Acceptance criteria

- [ ] 所有 01-06 的验收标准全部通过
- [ ] 标题栏按钮和侧边栏切换正常联动
- [ ] 编辑区信息栏正确显示当前笔记状态
- [ ] 右键菜单导出功能正常工作
- [ ] 设置面板可以正常打开/关闭
- [ ] 所有动画过渡流畅
- [ ] 窗口状态（位置、大小、侧边栏状态）正确持久化
- [ ] 无笔记打开时 UI 状态正确（标题栏显示"素简"，信息栏显示占位符）
- [ ] 未保存状态在标题栏和信息栏都正确显示

## Implementation notes

- 集成测试：验证各模块间的状态传递和事件通信
- UI 测试：验证动画、布局、响应式行为
- 边界情况：无笔记、外部笔记、大量笔记、窗口极小/极大
- 性能验证：动画不卡顿，状态更新不闪烁

## Blocked by

- 01-fix-window-controls
- 02-redesign-titlebar
- 03-sidebar-toggle
- 04-editor-info-bar
- 05-context-menu-enhance
- 06-settings-panel
