# Issue 追踪器：本地 Markdown

本仓库的 Issue 和 PRD 以 Markdown 文件形式存放在 `.scratch/` 目录下。

## 约定

- 每个功能一个目录：`.scratch/<功能标识>/`
- PRD 文件：`.scratch/<功能标识>/PRD.md`
- 实现 Issue：`<功能标识>/issues/<编号>-<标识>.md`，从 `01` 开始编号
- 分诊状态记录在每个 Issue 文件顶部的 `Status:` 行（参见 `triage-labels.md` 了解角色字符串）
- 评论和对话历史追加到文件底部的 `## Comments` 标题下

## 当技能说"发布到 Issue 追踪器"

在 `.scratch/<功能标识>/` 下创建新文件（如需要则创建目录）。

## 当技能说"获取相关工单"

读取引用路径的文件。用户通常会直接传递路径或 Issue 编号。
