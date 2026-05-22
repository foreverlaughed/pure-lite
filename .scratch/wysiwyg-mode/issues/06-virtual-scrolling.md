# 虚拟滚动优化

## Status: ready-for-agent

## What to build

实现虚拟滚动优化，确保大型文档在WYSIWYG模式下能够流畅编辑。

## Acceptance criteria

- [ ] 实现虚拟滚动，只渲染可见区域的Markdown内容
- [ ] 使用Intersection Observer检测可见区域
- [ ] 动态加载和卸载内容
- [ ] 大型文档（1000+行）编辑性能良好
- [ ] 滚动流畅，无卡顿

## Blocked by

- 01-basic-wysiwyg-editor
- 02-markdown-rendering