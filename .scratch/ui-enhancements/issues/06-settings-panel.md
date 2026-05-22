Status: ready-for-agent

## What to build

新建设置面板框架，从窗口右侧滑出，固定宽度 320px，不遮挡编辑器内容。通过标题栏设置按钮或 `Ctrl+,` 快捷键打开。

## Acceptance criteria

- [ ] 标题栏设置按钮点击后打开设置面板
- [ ] `Ctrl+,` 快捷键打开设置面板
- [ ] 设置面板从右侧滑入，宽度 320px
- [ ] 面板打开时编辑器内容不被遮挡（面板覆盖在编辑器上方）
- [ ] 面板有关闭按钮或点击外部区域关闭
- [ ] 面板显示"设置"标题
- [ ] 面板内容区域为空白框架（具体设置项后续补充）
- [ ] 面板有平滑的滑入/滑出动画（250ms）
- [ ] 面板背景为暖色调（与 UI 一致）

## Implementation notes

- 新建 `SettingsPanel.svelte` 组件
- Props：`isOpen`, `onClose`
- 动画：`transform: translateX(100%)` → `translateX(0)`，`transition: transform 0.25s ease`
- 面板位置：`position: fixed; right: 0; top: 0; bottom: 0; width: 320px; z-index: 100`
- 背景色：`#FAF8F4`（与其他面板一致）
- `App.svelte` 添加 `isSettingsOpen` 状态
- `App.svelte` 的 `handleKeydown` 添加 `Ctrl+,` 快捷键
- 设置项存储在 localStorage，key 为 `sujian-settings`

## Blocked by

- 02-redesign-titlebar
