# 素简 UI 修复与设置功能设计文档

## 概述

本次改动包含 7 项 Bug 修复和 8 项新功能，旨在提升素简的用户体验和功能完整性。

## 设计原则

- 保持现有的纸质温暖风格（暖色调 `#FAF8F4`、`#2D2D2D`、`#EBE8E0`）
- 修复问题前必须确认根因，避免盲目修改
- 所有动画效果流畅自然，符合主流应用标准

---

## 第一部分：Bug 修复

### 1. 编辑时弹出"文件已被外部修改"

**问题描述：** 打开笔记后直接打字，会弹出"文件已被外部修改"对话框；点击"保留我的版本"后继续打字，弹窗会再次出现。

**根因分析：** Windows 上的文件监听器（`notify` crate）会把文件元数据变化（如访问时间更新）误判为文件内容修改事件。

**修复方案：** 在 `file-conflict.ts` 的 `listen('file-changed', ...)` 回调中，添加内容比对步骤：

1. 收到 `file-changed` 事件后，调用 `invoke('read_local_file', { path })` 读取文件内容
2. 将读取到的内容与当前内存中的 `latestContent` 进行比对
3. 如果内容相同，说明是误报，忽略该事件
4. 如果内容不同，才设置 `conflictDialog` 弹出冲突对话框

**涉及文件：**
- `src/lib/file-conflict.ts` — 修改 `watch` 函数中的事件处理逻辑
- `src/App.svelte` — 将 `latestContent` 传递给 `createFileConflictWatcher`

---

### 2. 侧边栏收起/展开动画文字变形

**问题描述：** 侧边栏收起/展开过程中，笔记卡片中的文字会被横向压缩变形。

**根因分析：** 当前实现通过 `width` 和 `min-width` 过渡动画，容器宽度变化时内部内容随之被挤压。

**修复方案：** 改为整体滑动动画：

```css
aside {
  width: 240px;
  min-width: 240px;
  overflow: hidden;
  transition: width 200ms ease, min-width 200ms ease;
}
aside.collapsed {
  width: 0;
  min-width: 0;
  border-right: none;
}
```

内容保持固定宽度，容器通过 `overflow: hidden` 裁剪内容，实现抽屉式滑动效果。

**涉及文件：**
- `src/lib/Sidebar.svelte` — 调整 CSS 样式

---

### 3. 窗口标题栏按钮无效

**问题描述：** 最小化、最大化、关闭按钮点击无反应，控制台报错 `Cannot read properties of undefined (reading 'metadata')`。

**根因分析：** Tauri v2 的 `getCurrentWindow()` API 在当前环境下返回的对象内部状态不正确。

**修复方案：** 检查 Tauri v2 API 的正确导入和使用方式：

1. 确认 `@tauri-apps/api/window` 的 `getCurrentWindow()` 在 Tauri v2 中的正确用法
2. 添加 try-catch 包装，防止 API 调用失败时静默失败
3. 在非 Tauri 环境（如浏览器开发时）禁用窗口控制按钮

```typescript
async function handleMinimize() {
  try {
    const win = getCurrentWindow();
    await win.minimize();
  } catch (e) {
    console.error('Failed to minimize window:', e);
  }
}
```

**涉及文件：**
- `src/lib/TitleBar.svelte` — 添加环境检测，修改按钮点击处理函数

---

### 4. 右键菜单不显示

**问题描述：** 右键点击工作区笔记，菜单完全不显示。

**根因分析：** `NoteCard` 的 `handleContextMenu` 调用 `e.preventDefault()` 但未调用 `e.stopPropagation()`，`contextmenu` 事件冒泡到 `window`，被 `ContextMenu` 组件的 `window.addEventListener('contextmenu', handleClick)` 捕获，立即关闭菜单。

**修复方案：** 在 `NoteCard.svelte` 的 `handleContextMenu` 中添加事件阻止：

```typescript
function handleContextMenu(e: MouseEvent) {
  e.preventDefault();
  e.stopPropagation();  // 阻止事件冒泡
  onContextMenu?.(e, note.path);
}
```

**涉及文件：**
- `src/lib/NoteCard.svelte` — 修改 `handleContextMenu` 函数

---

### 5. 搜索图标不垂直居中

**问题描述：** 侧边栏搜索框的放大镜图标没有垂直居中。

**根因分析：** 使用固定 `top: 18px` 定位，不会随输入框高度变化而自动居中。

**修复方案：**

```css
.search-icon {
  position: absolute;
  left: 18px;
  top: 50%;
  transform: translateY(-50%);
}
```

**涉及文件：**
- `src/lib/Sidebar.svelte` — 修改 `.search-icon` 样式

---

### 6. 笔记卡片只显示日期

**问题描述：** 笔记卡片的修改时间只显示日期（如"5月20日"），没有具体到分钟。

**根因分析：** `formatDate` 函数只使用 `toLocaleDateString` 格式化日期。

**修复方案：** 改为相对时间格式：

```typescript
function formatRelativeTime(ts: number): string {
  const now = Date.now() / 1000;
  const diff = now - ts;

  if (diff < 60) return '刚刚';
  if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`;

  const date = new Date(ts * 1000);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return '今天';
  if (date.toDateString() === yesterday.toDateString()) return '昨天';

  return date.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
}
```

**涉及文件：**
- `src/lib/NoteCard.svelte` — 替换 `formatDate` 函数

---

### 7. 设置面板打开无动画

**问题描述：** 点击设置图标时，设置面板瞬间打开，没有滑入动画；关闭时有动画。

**根因分析：** `visible` 和 `open` 在同一个 tick 中同时变为 true，元素渲染时已带有动画类，无过渡过程。

**修复方案：** 分离 `visible`（控制 DOM）和 `animated`（控制动画类）：

```typescript
let visible = $state(false);
let animated = $state(false);

$effect(() => {
  if (open) {
    visible = true;
    requestAnimationFrame(() => {
      animated = true;
    });
  } else {
    animated = false;
  }
});

function handleTransitionEnd() {
  if (!open) {
    visible = false;
  }
}
```

模板中使用 `class:visible={animated}` 和 `class:open={animated}`。

**涉及文件：**
- `src/lib/SettingsPanel.svelte` — 修改状态管理和模板

---

## 第二部分：新功能

### 8. 主题切换（深色/浅色/跟随系统）

**功能描述：** 在设置面板中添加主题选项，支持三种模式。

**实现方案：**

1. 使用 CSS 变量定义颜色主题：

```css
:root, [data-theme="light"] {
  --bg-primary: #FAF8F4;
  --bg-secondary: #FBF9F6;
  --text-primary: #2D2D2D;
  --text-secondary: #6B6B6B;
  --border-color: #EBE8E0;
  /* ... */
}

[data-theme="dark"] {
  --bg-primary: #1E1E1E;
  --bg-secondary: #252526;
  --text-primary: #D4D4D4;
  --text-secondary: #808080;
  --border-color: #3E3E3E;
  /* ... */
}
```

2. 在 `App.svelte` 中根据主题设置 `document.documentElement.dataset.theme`

3. "跟随系统"模式下，监听 `prefers-color-scheme` 媒体查询

4. 深色模式下编辑器配色同步切换（CodeMirror 主题）

**涉及文件：**
- `src/app.css` — 添加 CSS 变量和深色主题样式
- `src/App.svelte` — 添加主题状态管理和切换逻辑
- `src/lib/SettingsPanel.svelte` — 添加主题选择 UI
- `src/lib/Editor.svelte` — 支持 CodeMirror 主题切换

---

### 9. 笔记目录（工作区显示）

**功能描述：** 在设置面板顶部显示当前工作区路径，提供修改按钮。

**实现方案：**

在设置面板顶部添加工作区信息区域：

```svelte
<div class="workspace-section">
  <div class="workspace-label">当前工作区</div>
  <div class="workspace-path">{workspacePath}</div>
  <button class="workspace-change-btn" onclick={handleChangeWorkspace}>
    修改工作区
  </button>
</div>
```

点击"修改工作区"调用 `invoke('pick_directory')` 选择新目录。

**涉及文件：**
- `src/lib/SettingsPanel.svelte` — 添加工作区信息 UI
- `src/App.svelte` — 传递 `workspacePath` 和修改回调

---

### 10. 设置项：关闭到托盘

**功能描述：** 关闭窗口时最小化到系统托盘，而不是退出应用。

**实现方案：**

1. 在 Rust 后端添加 `tauri-plugin-tray` 或使用 Tauri v2 内置的托盘 API
2. 修改窗口关闭事件处理：如果启用，隐藏窗口而非关闭
3. 在系统托盘中添加右键菜单，支持"显示窗口"和"退出"
4. 配置持久化到本地存储

**涉及文件：**
- `src-tauri/Cargo.toml` — 添加托盘插件依赖（如需要）
- `src-tauri/src/lib.rs` — 添加托盘相关命令
- `src/lib/SettingsPanel.svelte` — 添加设置项 UI
- `src/App.svelte` — 修改关闭事件处理

---

### 11. 设置项：开机自启

**功能描述：** 开机时自动启动应用。

**实现方案：**

使用 Tauri 官方插件 `tauri-plugin-autostart`：

1. 在 `Cargo.toml` 中添加依赖
2. 在 `lib.rs` 中注册插件
3. 提供 `enable-autostart` 和 `disable-autostart` 命令

**涉及文件：**
- `src-tauri/Cargo.toml` — 添加插件依赖
- `src-tauri/src/lib.rs` — 注册插件
- `src/lib/SettingsPanel.svelte` — 添加设置项 UI

---

### 12. 设置项：自动保存笔记

**功能描述：** 编辑内容后定时保存（默认 5 秒），可关闭。

**实现方案：**

1. 在 `App.svelte` 中添加自动保存定时器
2. 当 `latestContent` 变化且未保存时，启动定时器
3. 定时器到期后调用 `handleForceSave()`
4. 在设置面板中添加开关和保存间隔选项

**涉及文件：**
- `src/App.svelte` — 添加自动保存逻辑
- `src/lib/SettingsPanel.svelte` — 添加设置项 UI

---

### 13. 设置项：编辑器字号

**功能描述：** 可选 12/14/16/18/20px，通过 CSS 变量控制编辑器字体大小。

**实现方案：**

1. 在 CSS 变量中定义 `--editor-font-size`
2. 在设置面板中添加字号选择下拉框
3. 修改后更新 CSS 变量

**涉及文件：**
- `src/app.css` — 添加 CSS 变量
- `src/lib/SettingsPanel.svelte` — 添加设置项 UI
- `src/lib/Editor.svelte` — 使用 CSS 变量

---

### 14. 设置项：显示文件扩展名

**功能描述：** 控制侧边栏笔记名称是否显示 `.md`/`.txt` 后缀。

**实现方案：**

1. 在 `NoteCard.svelte` 中根据设置决定是否显示扩展名
2. 在设置面板中添加开关

**涉及文件：**
- `src/lib/NoteCard.svelte` — 修改名称显示逻辑
- `src/lib/SettingsPanel.svelte` — 添加设置项 UI

---

### 15. 设置项：拼写检查

**功能描述：** 控制编辑器 `spellcheck` 属性。

**实现方案：**

1. 在 `Editor.svelte` 中根据设置设置 `spellcheck` 属性
2. 在设置面板中添加开关

**涉及文件：**
- `src/lib/Editor.svelte` — 修改 `spellcheck` 属性
- `src/lib/SettingsPanel.svelte` — 添加设置项 UI

---

## 设置项默认值汇总

| 设置项 | 默认值 |
|--------|--------|
| 主题 | 跟随系统 |
| 关闭到托盘 | 关 |
| 开机自启 | 关 |
| 自动保存笔记 | 开（5 秒） |
| 编辑器字号 | 14px |
| 显示文件扩展名 | 关 |
| 拼写检查 | 关 |

---

## 实施顺序建议

1. **Bug 修复**（优先级高，立即提升体验）
   - 1 → 4 → 2 → 5 → 6 → 7 → 3

2. **新功能**（按依赖关系排序）
   - 8（主题）→ 9（工作区显示）→ 10-15（设置项）

---

## 验收标准

- [ ] 编辑内容不再误弹"文件已被外部修改"
- [ ] 侧边栏收起/展开动画流畅，文字不变形
- [ ] 窗口标题栏按钮在 Tauri 环境下正常工作
- [ ] 右键菜单正常显示导出、重命名、删除选项
- [ ] 搜索图标垂直居中
- [ ] 笔记卡片显示相对时间
- [ ] 设置面板打开/关闭都有滑入/滑出动画
- [ ] 主题切换正常工作，深色模式下编辑器配色同步
- [ ] 所有设置项可正常切换并持久化
