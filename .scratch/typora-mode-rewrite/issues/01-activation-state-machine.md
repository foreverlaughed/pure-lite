Status: ready-for-agent

## Parent

PRD：Typora 模式完全重写

## What to build

实现激活/去激活状态机，让 Markdown 语法标记根据光标位置动态切换显隐状态。

核心逻辑：
- 当光标不在装饰范围内部时，标记完全隐藏（使用 `Decoration.replace({})`）
- 当光标通过点击或方向键进入装饰范围时，标记瞬间显形（切换为 `Decoration.mark({})`，样式变淡/灰色）
- 光标在文字中的绝对字符位置不丢失，不发生光标跳跃
- 支持所有行内样式（加粗、斜体、行内代码、链接、删除线）和块级样式（标题、引用、列表、代码块）

状态机设计（来自原型）：
```
state = { 
  cursorPos: number,
  activeRanges: RangeSet<Decoration>,  // 光标当前所在的装饰范围
}

on cursor change:
  1. 计算新光标位置所在的装饰范围
  2. 对比旧的 activeRanges
  3. 对于离开光标的范围：将 Decoration.mark 替换为 Decoration.replace（隐藏标记）
  4. 对于进入光标的范围：将 Decoration.replace 替换为 Decoration.mark（显示标记）
  5. 更新 activeRanges
```

## Acceptance criteria

- [ ] 行内样式（加粗、斜体、行内代码、链接、删除线）在光标不在其内部时完全隐藏标记
- [ ] 行内样式在光标进入时标记显形，样式变淡（灰色/低字重）
- [ ] 光标位置在标记显形/隐藏时不丢失
- [ ] 块级样式（标题、引用、列表）在光标不在其行内时隐藏控制符
- [ ] 块级样式在光标进入其行内时控制符显形
- [ ] 代码块在光标不在其内部时隐藏 ` ``` ` 标记
- [ ] 代码块在光标进入时显形 ` ``` ` 标记
- [ ] 水平分割线在光标不在其上时渲染为线条
- [ ] 水平分割线在光标点击时恢复为 `---` 文本态
- [ ] 所有现有测试继续通过
- [ ] 新增激活/去激活状态机的单元测试

## Blocked by

None - can start immediately
