# 光标同步

## Status: ready-for-agent

## What to build

实现源码和渲染层之间的光标位置同步。用户在编辑时，光标应该在渲染后的文本中显示，而不是在源码中。

## Acceptance criteria

- [ ] 创建CursorSync.ts模块
- [ ] 能够跟踪源码中的光标位置
- [ ] 能够将光标位置映射到渲染层
- [ ] 光标移动和选择在渲染层中正确显示
- [ ] 光标同步性能良好，无延迟感
- [ ] 支持多光标选择

## Blocked by

- 01-basic-wysiwyg-editor
- 02-markdown-rendering