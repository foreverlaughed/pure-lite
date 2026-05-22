# Issue 03: 侧边栏字数保存后更新

## Status: ready-for-agent

## What to build

使用笔记切换保存后，左侧笔记栏的字数应正确更新。

## 根因

`handleSaved` 使用 `selectedNote` 查找要更新的笔记条目，但此时 `selectedNote` 已切换到目标笔记，导致字数更新到了错误的笔记上。

## Acceptance criteria

- [ ] 保存笔记后，侧边栏该笔记的字数立即更新
- [ ] 通过切换笔记保存（未保存对话框→保存），字数正确更新到源笔记
- [ ] 通过 Ctrl+S 手动保存，字数正确更新
- [ ] 自动保存后字数正确更新

## 修复方案

在 `handleForceSave` 中缓存当前笔记路径 `lastSavedNotePath`，在 `handleSaved` 中使用缓存路径而非 `selectedNote`。

## Blocked by

None
