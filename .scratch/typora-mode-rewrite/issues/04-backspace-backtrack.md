Status: ready-for-agent

## Parent

PRD：Typora 模式完全重写

## What to build

实现删除键的反向回溯逻辑，让 Backspace 在行内样式中遵循 Typora 的交互行为。

场景设计：
- 如果光标位于一个渲染好的加粗文本 **文本** 的紧后方：按一下 Backspace，不要直接删掉"本"字，而是先让两边的 `**` 显形，光标停留在 `文本|` 的末尾
- 用户看清结构后，再按一下才开始删除星号或文字
- 斜体、行内代码、删除线等行内样式遵循相同的逻辑

状态机设计：
```
state = { backtrackMode: boolean }

on Backspace:
  if backtrackMode is true:
    // 正常删除
    dispatch delete character
    backtrackMode = false
  else:
    // 检查光标是否在行内样式标记的紧后方
    if cursor is immediately after a rendered inline style:
      // 显形标记
      activate the decoration (show markers)
      backtrackMode = true
      // 不删除任何内容
    else:
      // 正常删除
      dispatch delete character
```

## Acceptance criteria

- [ ] 光标在加粗文本紧后方按 Backspace，先显形 `**` 标记，不删除内容
- [ ] 光标在加粗文本紧后方再按 Backspace，开始删除星号或文字
- [ ] 光标在斜体文本紧后方按 Backspace，先显形 `*` 标记
- [ ] 光标在行内代码紧后方按 Backspace，先显形反引号标记
- [ ] 光标在删除线文本紧后方按 Backspace，先显形 `~~` 标记
- [ ] 光标在链接文本紧后方按 Backspace，先显形链接标记
- [ ] 非行内样式后方的 Backspace 行为不受影响
- [ ] 所有现有测试继续通过
- [ ] 新增删除键反向回溯的单元测试

## Blocked by

- 01-activation-state-machine.md（需要激活/去激活状态机作为基础）
