Status: ready-for-agent

## What to build

修复 Tauri 无边框窗口的拖动和窗口控制按钮功能。当前 `TitleBar.svelte` 已实现 `data-tauri-drag-region` 和最小化/最大化/关闭按钮，但功能不工作。

## Acceptance criteria

- [ ] 窗口标题栏区域可以拖动窗口
- [ ] 最小化按钮点击后窗口最小化
- [ ] 最大化按钮点击后窗口最大化/还原
- [ ] 关闭按钮点击后窗口关闭
- [ ] 拖动区域不覆盖按钮（按钮可正常点击）

## Implementation notes

- 检查 `data-tauri-drag-region` 是否正确应用
- 确认 Tauri v2 窗口 API 调用正确
- 可能需要调整 CSS 确保拖动区域和按钮不冲突

## Blocked by

- 无
