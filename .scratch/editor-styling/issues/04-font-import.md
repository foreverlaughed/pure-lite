# Issue 04: 字体文件导入功能

## Status: ready-for-agent

## What to build

允许用户导入 .ttf/.otf/.woff 字体文件，导入后可在字体选择下拉列表中使用，重启后依然可用。

## Acceptance criteria

- [ ] 设置面板字体选择器旁有"导入字体"按钮
- [ ] 点击后打开文件选择对话框，仅允许 .ttf/.otf/.woff 文件
- [ ] 导入的字体立即可选并应用到编辑器
- [ ] 导入的字体在重启后依然可用（持久化存储）
- [ ] 导入的字体显示在下拉列表的"已导入"分组中
- [ ] 单个字体文件限制 ≤500KB，超出时提示用户
- [ ] 导入的字体可删除

## 技术要点

- File API 读取字体文件 → `ArrayBuffer` → Base64
- 持久化到 localStorage（key: `sujian-imported-fonts`，格式 `{ name, base64, type }[]`）
- 运行时注入 `@font-face` 样式标签
- Tauri 文件对话框 API（`open`）选择字体文件
- 字体列表分为"预置"和"已导入"两个分组

## Blocked by

- Issue 03（字体管理核心）
