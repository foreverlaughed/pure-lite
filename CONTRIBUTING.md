# 贡献指南

感谢你对素简项目的关注！本文档将帮助你快速上手开发。

## 开发环境搭建

### 前置要求

- **Node.js** 18+ (推荐使用 nvm 管理版本)
- **Rust** 1.70+ (通过 [rustup](https://rustup.rs/) 安装)
- **Tauri CLI** 2.x
- **系统依赖**：参考 [Tauri 系统依赖指南](https://tauri.app/v1/guides/getting-started/prerequisites)

### 安装步骤

```bash
# 1. 克隆仓库
git clone <仓库地址>
cd 素简

# 2. 安装前端依赖
npm install

# 3. 安装 Rust 依赖
cd src-tauri
cargo fetch
cd ..

# 4. 启动开发服务器
npm run tauri dev
```

## 开发规范

### 代码风格

- **TypeScript**：严格模式，使用 `interface` 定义对象结构
- **Svelte**：使用 Svelte 5 runes（`$state`、`$derived`、`$effect`、`$props`）
- **Rust**：遵循 `rustfmt` 默认格式
- **CSS**：优先使用 CSS 变量（`--bg-primary`、`--text-primary` 等），便于主题切换
- **图标**：使用 Lucide Svelte 图标库，保持风格统一

### 命名规范

- 组件：PascalCase（如 `Sidebar.svelte`）
- 工具函数：camelCase（如 `filterNotes`）
- Rust 函数：snake_case（如 `read_local_file`）
- 测试文件：`*.test.ts` 或 `*.test.rs`

### 文件组织

- 组件放在 `src/lib/` 目录
- 工具函数与组件同级放置
- 测试文件与源文件同目录
- Rust 命令统一在 `src-tauri/src/lib.rs` 中定义

### 提交规范

使用 [Conventional Commits](https://www.conventionalcommits.org/) 格式：

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

类型：
- `feat`: 新功能
- `fix`: 修复 Bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 重构
- `test`: 测试相关
- `chore`: 构建/工具相关

示例：
```
feat(editor): 添加 Markdown 语法高亮
fix(sidebar): 修复搜索过滤不生效的问题
docs: 更新 README 安装说明
```

## 测试

### 前端测试

```bash
# 运行所有测试
npm run test

# 监听模式
npx vitest

# 运行特定测试文件
npx vitest run src/lib/workspace.test.ts
```

### Rust 测试

```bash
cd src-tauri
cargo test --lib
```

### 类型检查

```bash
npm run check
```

## 项目架构

### 前端架构

```
App.svelte (主应用)
├── TitleBar.svelte (自定义标题栏)
│   ├── 操作按钮: 侧边栏切换、撤销、保存、删除
│   ├── 动态标题: 素简 — {文件名}
│   └── 窗口控制: 设置、最小化、最大化、关闭
├── Sidebar.svelte (侧边栏)
│   ├── NoteCard.svelte (笔记卡片)
│   └── ContextMenu.svelte (右键菜单)
├── EditorInfoBar.svelte (编辑区信息栏)
│   └── ViewModeSwitcher.svelte (视图切换)
├── Editor.svelte (CodeMirror 编辑器)
├── Preview.svelte (Markdown 预览)
├── StatusBar.svelte (状态栏)
├── SettingsPanel.svelte (设置面板)
└── WelcomeScreen.svelte (欢迎界面)
```

### 后端架构

Rust 后端通过 Tauri 命令提供文件系统操作：

- `read_local_file` — 读取文件内容
- `write_local_file` — 写入文件内容
- `scan_workspace` — 扫描工作区文件
- `watch_file` — 监听文件变化
- `delete_file` — 删除文件（移至回收站）
- `rename_file` — 重命名文件
- `copy_file` — 复制文件
- `show_save_dialog` — 显示保存对话框
- `open_file_dialog` — 显示打开对话框
- `pick_directory` — 选择目录

### 数据流

```
用户操作 → Svelte 组件 → Tauri invoke() → Rust 命令 → 文件系统
                                    ↓
                              事件监听 ← 文件变化通知
```

## 常见问题

### Q: 开发时热更新不工作？

确保 `vite.config.ts` 中的 HMR 配置正确，且 Tauri 窗口已加载完成。

### Q: Rust 编译失败？

1. 检查 Rust 版本：`rustc --version`
2. 更新依赖：`cd src-tauri && cargo update`
3. 清理构建缓存：`cd src-tauri && cargo clean`

### Q: 测试中 localStorage 未定义？

在 `vitest.config.ts` 中已配置 `src/test-setup.ts` 提供 localStorage mock。

### Q: 如何添加新的 Tauri 命令？

1. 在 `src-tauri/src/lib.rs` 中添加 `#[tauri::command]` 函数
2. 在 `tauri::Builder::default().invoke_handler()` 中注册
3. 在前端通过 `invoke('command_name', { params })` 调用
4. 如果需要新权限，在 `src-tauri/capabilities/default.json` 中添加

### Q: 如何添加新的 Lucide 图标？

1. 从 [lucide.dev](https://lucide.dev/icons/) 查找图标名称
2. 导入：`import { IconName } from 'lucide-svelte/icons/icon-name'`
3. 使用：`<IconName size={16} />`

## 相关资源

- [Tauri 文档](https://tauri.app/)
- [Svelte 5 文档](https://svelte.dev/)
- [CodeMirror 6 文档](https://codemirror.net/)
- [Vite 文档](https://vitejs.dev/)
