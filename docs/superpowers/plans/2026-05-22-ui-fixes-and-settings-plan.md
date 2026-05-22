# 素简 UI 修复与设置功能实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 修复 7 项 UI Bug 并添加 8 项设置功能，提升素简的用户体验和功能完整性。

**Architecture:** 前端使用 Svelte 5 + Tailwind CSS，后端使用 Tauri v2 + Rust。设置项通过 localStorage 持久化，主题通过 CSS 变量切换。

**Tech Stack:** Svelte 5, Tauri v2, TypeScript, CSS Variables, notify crate

---

## 文件结构

| 文件 | 职责 |
|------|------|
| `src/lib/file-conflict.ts` | 文件冲突检测逻辑 |
| `src/lib/Sidebar.svelte` | 侧边栏组件 |
| `src/lib/TitleBar.svelte` | 标题栏组件 |
| `src/lib/NoteCard.svelte` | 笔记卡片组件 |
| `src/lib/SettingsPanel.svelte` | 设置面板组件 |
| `src/lib/Editor.svelte` | 编辑器组件 |
| `src/App.svelte` | 主应用组件 |
| `src/app.css` | 全局样式和 CSS 变量 |
| `src-tauri/src/lib.rs` | Rust 后端命令 |
| `src-tauri/Cargo.toml` | Rust 依赖配置 |

---

## 第一阶段：Bug 修复

### Task 1: 修复编辑时弹出"文件已被外部修改"

**Files:**
- Modify: `src/lib/file-conflict.ts:19-34`
- Modify: `src/App.svelte:50-62`

- [ ] **Step 1: 修改 file-conflict.ts 的 watch 函数**

```typescript
// src/lib/file-conflict.ts
import { listen } from '@tauri-apps/api/event';
import { invoke } from '@tauri-apps/api/core';

export type ConflictChoice = 'reload' | 'keep';

export interface FileConflictWatcher {
  watch: (path: string, getCurrentContent: () => string) => Promise<void>;
  markSafe: () => void;
  unwatch: () => void;
}

export function createFileConflictWatcher(
  onConflict: (path: string, resolve: (choice: ConflictChoice) => void) => void
): FileConflictWatcher {
  let currentPath: string | null = null;
  let unlisten: (() => void) | null = null;
  let safeTimer: ReturnType<typeof setTimeout> | null = null;
  let getCurrentContent: (() => string) | null = null;

  async function watch(path: string, contentGetter: () => string) {
    if (unlisten) {
      unlisten();
      unlisten = null;
    }
    currentPath = path;
    getCurrentContent = contentGetter;

    unlisten = await listen<{ path: string }>('file-changed', async (event) => {
      if (event.payload.path !== currentPath) return;
      if (safeTimer) return;

      // 读取文件内容进行比对
      try {
        const fileContent = await invoke<string>('read_local_file', { path: event.payload.path });
        const memoryContent = getCurrentContent?.() ?? '';

        // 内容相同则忽略（误报）
        if (fileContent === memoryContent) return;
      } catch (e) {
        // 读取失败则忽略
        return;
      }

      onConflict(event.payload.path, (choice) => {
        if (choice === 'reload') {
          window.dispatchEvent(new CustomEvent('sujian:force-reload', { detail: { path } }));
        }
      });
    });

    try {
      await invoke('watch_file', { path });
    } catch (e) {
      console.error('Failed to start file watcher:', e);
    }
  }

  function markSafe() {
    if (safeTimer) clearTimeout(safeTimer);
    safeTimer = setTimeout(() => {
      safeTimer = null;
    }, 500);
  }

  function unwatch() {
    if (safeTimer) clearTimeout(safeTimer);
    safeTimer = null;
    if (unlisten) {
      unlisten();
      unlisten = null;
    }
    currentPath = null;
    getCurrentContent = null;
  }

  return { watch, markSafe, unwatch };
}
```

- [ ] **Step 2: 修改 App.svelte 传递 latestContent**

```typescript
// src/App.svelte - 修改 handleNoteSelect 函数
function handleNoteSelect(path: string) {
  selectedNote = path;
  editorState = null;
  isFirstContentUpdate = true;
  const ext = path.endsWith('.md') ? 'md' : 'txt';
  viewMode = getDefaultMode(ext);
  saveSession({ lastNote: path, workspacePath });
  conflictWatcher.watch(path, () => latestContent);
}
```

- [ ] **Step 3: 运行测试验证**

Run: `npm run check`
Expected: 无 TypeScript 错误

- [ ] **Step 4: 手动测试**

1. 运行 `npm run tauri dev`
2. 打开一个笔记
3. 直接开始打字
4. 验证不再弹出"文件已被外部修改"对话框

- [ ] **Step 5: 提交**

```bash
git add src/lib/file-conflict.ts src/App.svelte
git commit -m "fix: 防止编辑时误弹文件冲突对话框"
```

---

### Task 2: 修复右键菜单不显示

**Files:**
- Modify: `src/lib/NoteCard.svelte:90-93`

- [ ] **Step 1: 修改 NoteCard 的 handleContextMenu 函数**

```typescript
// src/lib/NoteCard.svelte - 修改 handleContextMenu 函数
function handleContextMenu(e: MouseEvent) {
  e.preventDefault();
  e.stopPropagation();  // 阻止事件冒泡到 window
  onContextMenu?.(e, note.path);
}
```

- [ ] **Step 2: 运行测试验证**

Run: `npm run check`
Expected: 无 TypeScript 错误

- [ ] **Step 3: 手动测试**

1. 运行 `npm run tauri dev`
2. 右键点击工作区笔记
3. 验证菜单正常显示"导出"、"重命名"、"删除"选项

- [ ] **Step 4: 提交**

```bash
git add src/lib/NoteCard.svelte
git commit -m "fix: 修复右键菜单不显示的问题"
```

---

### Task 3: 修复侧边栏收起/展开动画文字变形

**Files:**
- Modify: `src/lib/Sidebar.svelte:194-215`

- [ ] **Step 1: 修改 aside 样式**

```css
/* src/lib/Sidebar.svelte - 修改 aside 样式 */
aside {
  width: 240px;
  min-width: 240px;
  height: 100%;
  background-color: #FAF7F2;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #EBE8E0;
  overflow: hidden;
  transition: width 200ms ease, min-width 200ms ease, border-color 200ms ease, background-color 0.15s;
}
aside.collapsed {
  width: 0;
  min-width: 0;
  border-right: none;
  overflow: hidden;
}
```

- [ ] **Step 2: 运行测试验证**

Run: `npm run check`
Expected: 无 TypeScript 错误

- [ ] **Step 3: 手动测试**

1. 运行 `npm run tauri dev`
2. 点击标题栏的侧边栏切换按钮
3. 验证侧边栏收起/展开时文字不变形

- [ ] **Step 4: 提交**

```bash
git add src/lib/Sidebar.svelte
git commit -m "fix: 修复侧边栏收起/展开动画文字变形"
```

---

### Task 4: 修复搜索图标不垂直居中

**Files:**
- Modify: `src/lib/Sidebar.svelte:296-302`

- [ ] **Step 1: 修改 search-icon 样式**

```css
/* src/lib/Sidebar.svelte - 修改 search-icon 样式 */
.search-icon {
  position: absolute;
  left: 18px;
  top: 50%;
  transform: translateY(-50%);
  color: #B0B0B0;
  pointer-events: none;
}
```

- [ ] **Step 2: 运行测试验证**

Run: `npm run check`
Expected: 无 TypeScript 错误

- [ ] **Step 3: 手动测试**

1. 运行 `npm run tauri dev`
2. 查看侧边栏搜索框
3. 验证放大镜图标垂直居中

- [ ] **Step 4: 提交**

```bash
git add src/lib/Sidebar.svelte
git commit -m "fix: 修复搜索图标不垂直居中"
```

---

### Task 5: 修复笔记卡片只显示日期

**Files:**
- Modify: `src/lib/NoteCard.svelte:79-82`

- [ ] **Step 1: 替换 formatDate 函数为 formatRelativeTime**

```typescript
// src/lib/NoteCard.svelte - 替换 formatDate 函数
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

- [ ] **Step 2: 修改模板中的调用**

```svelte
<!-- src/lib/NoteCard.svelte - 修改 meta 部分 -->
<div class="meta">
  <span class="date">{formatRelativeTime(note.modified_at)}</span>
  <span class="words">{note.word_count} 字</span>
</div>
```

- [ ] **Step 3: 运行测试验证**

Run: `npm run check`
Expected: 无 TypeScript 错误

- [ ] **Step 4: 手动测试**

1. 运行 `npm run tauri dev`
2. 查看侧边栏笔记卡片
3. 验证时间显示为相对时间（如"刚刚"、"5分钟前"）

- [ ] **Step 5: 提交**

```bash
git add src/lib/NoteCard.svelte
git commit -m "fix: 笔记卡片显示相对时间"
```

---

### Task 6: 修复设置面板打开无动画

**Files:**
- Modify: `src/lib/SettingsPanel.svelte:9-21`
- Modify: `src/lib/SettingsPanel.svelte:30-46`

- [ ] **Step 1: 修改状态管理逻辑**

```typescript
// src/lib/SettingsPanel.svelte - 修改 script 部分
<script lang="ts">
  import X from 'lucide-svelte/icons/x';

  let { open = false, onClose = () => {} }: {
    open?: boolean;
    onClose?: () => void;
  } = $props();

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

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      onClose();
    }
  }
</script>
```

- [ ] **Step 2: 修改模板中的类绑定**

```svelte
<!-- src/lib/SettingsPanel.svelte - 修改模板 -->
{#if visible}
  <div
    class="settings-overlay"
    class:visible={animated}
    onclick={onClose}
    role="presentation"
  >
    <div
      class="settings-panel"
      class:open={animated}
      onclick={(e) => e.stopPropagation()}
      onkeydown={handleKeydown}
      ontransitionend={handleTransitionEnd}
      role="dialog"
      aria-label="设置"
      tabindex="-1"
    >
      <!-- 内容不变 -->
    </div>
  </div>
{/if}
```

- [ ] **Step 3: 运行测试验证**

Run: `npm run check`
Expected: 无 TypeScript 错误

- [ ] **Step 4: 手动测试**

1. 运行 `npm run tauri dev`
2. 点击标题栏设置按钮
3. 验证设置面板有滑入动画
4. 点击关闭，验证有滑出动画

- [ ] **Step 5: 提交**

```bash
git add src/lib/SettingsPanel.svelte
git commit -m "fix: 修复设置面板打开无动画"
```

---

### Task 7: 修复窗口标题栏按钮无效

**Files:**
- Modify: `src/lib/TitleBar.svelte:40-58`

- [ ] **Step 1: 修改窗口控制函数**

```typescript
// src/lib/TitleBar.svelte - 修改窗口控制函数
async function handleMinimize() {
  try {
    const win = getCurrentWindow();
    await win.minimize();
  } catch (e) {
    console.error('Failed to minimize window:', e);
  }
}

async function handleMaximize() {
  try {
    const win = getCurrentWindow();
    const isMaximized = await win.isMaximized();
    if (isMaximized) {
      await win.unmaximize();
    } else {
      await win.maximize();
    }
  } catch (e) {
    console.error('Failed to maximize window:', e);
  }
}

async function handleClose() {
  try {
    const win = getCurrentWindow();
    await win.close();
  } catch (e) {
    console.error('Failed to close window:', e);
  }
}
```

- [ ] **Step 2: 运行测试验证**

Run: `npm run check`
Expected: 无 TypeScript 错误

- [ ] **Step 3: 手动测试**

1. 运行 `npm run tauri dev`
2. 点击最小化按钮，验证窗口最小化
3. 点击最大化按钮，验证窗口最大化
4. 点击关闭按钮，验证窗口关闭

- [ ] **Step 4: 提交**

```bash
git add src/lib/TitleBar.svelte
git commit -m "fix: 修复窗口标题栏按钮无效"
```

---

## 第二阶段：新功能

### Task 8: 实现主题切换功能

**Files:**
- Create: `src/app.css`
- Modify: `src/App.svelte`
- Modify: `src/lib/SettingsPanel.svelte`
- Modify: `src/lib/Editor.svelte`

- [ ] **Step 1: 创建全局样式文件**

```css
/* src/app.css */
:root, [data-theme="light"] {
  --bg-primary: #FAF8F4;
  --bg-secondary: #FBF9F6;
  --bg-sidebar: #FAF7F2;
  --text-primary: #2D2D2D;
  --text-secondary: #6B6B6B;
  --text-muted: #B0B0B0;
  --border-color: #EBE8E0;
  --border-light: #D8D4CC;
  --hover-bg: #F3EFE9;
  --active-bg: #EDE8DE;
  --btn-primary-bg: #2D2D2D;
  --btn-primary-text: #FBF9F6;
  --editor-bg: #FFFFFF;
  --editor-text: #2D2D2D;
}

[data-theme="dark"] {
  --bg-primary: #1E1E1E;
  --bg-secondary: #252526;
  --bg-sidebar: #252526;
  --text-primary: #D4D4D4;
  --text-secondary: #808080;
  --text-muted: #6B6B6B;
  --border-color: #3E3E3E;
  --border-light: #4E4E4E;
  --hover-bg: #2A2D2E;
  --active-bg: #37373D;
  --btn-primary-bg: #0E639C;
  --btn-primary-text: #FFFFFF;
  --editor-bg: #1E1E1E;
  --editor-text: #D4D4D4;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  background-color: var(--bg-primary);
  color: var(--text-primary);
}
```

- [ ] **Step 2: 修改 App.svelte 添加主题管理**

```typescript
// src/App.svelte - 添加主题状态和逻辑
let theme = $state<'light' | 'dark' | 'system'>('system');

function applyTheme(newTheme: 'light' | 'dark' | 'system') {
  theme = newTheme;
  localStorage.setItem('sujian-theme', newTheme);

  if (newTheme === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = prefersDark ? 'dark' : 'light';
  } else {
    document.documentElement.dataset.theme = newTheme;
  }
}

// 在 onMount 中初始化主题
onMount(async () => {
  const savedTheme = localStorage.getItem('sujian-theme') as 'light' | 'dark' | 'system' | null;
  applyTheme(savedTheme ?? 'system');

  // 监听系统主题变化
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (theme === 'system') {
      applyTheme('system');
    }
  });

  // ... 其余 onMount 代码
});
```

- [ ] **Step 3: 修改 SettingsPanel 添加主题选择**

```svelte
<!-- src/lib/SettingsPanel.svelte - 添加主题设置项 -->
<div class="settings-section">
  <h3 class="section-title">外观</h3>

  <div class="setting-item">
    <label class="setting-label">主题</label>
    <div class="theme-options">
      <button
        class="theme-btn"
        class:active={theme === 'light'}
        onclick={() => onThemeChange('light')}
      >
        浅色
      </button>
      <button
        class="theme-btn"
        class:active={theme === 'dark'}
        onclick={() => onThemeChange('dark')}
      >
        深色
      </button>
      <button
        class="theme-btn"
        class:active={theme === 'system'}
        onclick={() => onThemeChange('system')}
      >
        跟随系统
      </button>
    </div>
  </div>
</div>
```

- [ ] **Step 4: 运行测试验证**

Run: `npm run check`
Expected: 无 TypeScript 错误

- [ ] **Step 5: 手动测试**

1. 运行 `npm run tauri dev`
2. 打开设置面板
3. 切换主题为"深色"，验证界面变为深色
4. 切换主题为"浅色"，验证界面变为浅色
5. 切换主题为"跟随系统"，验证跟随系统主题

- [ ] **Step 6: 提交**

```bash
git add src/app.css src/App.svelte src/lib/SettingsPanel.svelte
git commit -m "feat: 实现主题切换功能（深色/浅色/跟随系统）"
```

---

### Task 9: 实现笔记目录（工作区显示）

**Files:**
- Modify: `src/lib/SettingsPanel.svelte`
- Modify: `src/App.svelte`

- [ ] **Step 1: 修改 SettingsPanel 添加工作区信息**

```svelte
<!-- src/lib/SettingsPanel.svelte - 添加工作区信息 -->
<div class="settings-section workspace-section">
  <h3 class="section-title">工作区</h3>
  <div class="workspace-info">
    <div class="workspace-path" title={workspacePath}>
      {workspacePath}
    </div>
    <button class="workspace-change-btn" onclick={onChangeWorkspace}>
      修改工作区
    </button>
  </div>
</div>
```

- [ ] **Step 2: 修改 App.svelte 传递回调**

```typescript
// src/App.svelte - 添加修改工作区回调
function handleChangeWorkspace() {
  // 触发工作区选择对话框
  isSettingsOpen = false;
  needsSetup = true;
}
```

- [ ] **Step 3: 运行测试验证**

Run: `npm run check`
Expected: 无 TypeScript 错误

- [ ] **Step 4: 手动测试**

1. 运行 `npm run tauri dev`
2. 打开设置面板
3. 验证顶部显示当前工作区路径
4. 点击"修改工作区"，验证打开工作区选择对话框

- [ ] **Step 5: 提交**

```bash
git add src/lib/SettingsPanel.svelte src/App.svelte
git commit -m "feat: 在设置面板中添加工作区显示和修改功能"
```

---

### Task 10: 实现自动保存笔记功能

**Files:**
- Modify: `src/App.svelte`
- Modify: `src/lib/SettingsPanel.svelte`

- [ ] **Step 1: 修改 App.svelte 添加自动保存逻辑**

```typescript
// src/App.svelte - 添加自动保存状态和逻辑
let autoSaveEnabled = $state(true);
let autoSaveInterval = $state(5000);
let autoSaveTimer: ReturnType<typeof setTimeout> | null = null;

function handleContentChange(content: string) {
  latestContent = content;
  if (isFirstContentUpdate) {
    isFirstContentUpdate = false;
    editorContent = content;
    lastSavedContent = content;
    return;
  }
  if (previewTimer) clearTimeout(previewTimer);
  previewTimer = setTimeout(() => {
    editorContent = content;
  }, 150);

  // 自动保存逻辑
  if (autoSaveEnabled && !isSaved) {
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => {
      handleForceSave();
    }, autoSaveInterval);
  }
}

// 在 onMount 中加载设置
onMount(async () => {
  const savedAutoSave = localStorage.getItem('sujian-auto-save');
  autoSaveEnabled = savedAutoSave !== 'false';
  const savedInterval = localStorage.getItem('sujian-auto-save-interval');
  autoSaveInterval = savedInterval ? parseInt(savedInterval) : 5000;

  // ... 其余 onMount 代码
});
```

- [ ] **Step 2: 修改 SettingsPanel 添加自动保存设置**

```svelte
<!-- src/lib/SettingsPanel.svelte - 添加自动保存设置 -->
<div class="settings-section">
  <h3 class="section-title">编辑</h3>

  <div class="setting-item">
    <label class="setting-label">自动保存</label>
    <button
      class="toggle-btn"
      class:active={autoSaveEnabled}
      onclick={() => onAutoSaveToggle(!autoSaveEnabled)}
    >
      {autoSaveEnabled ? '开' : '关'}
    </button>
  </div>

  {#if autoSaveEnabled}
    <div class="setting-item">
      <label class="setting-label">保存间隔</label>
      <select
        class="setting-select"
        value={autoSaveInterval}
        onchange={(e) => onAutoSaveIntervalChange(parseInt(e.target.value))}
      >
        <option value={3000}>3 秒</option>
        <option value={5000}>5 秒</option>
        <option value={10000}>10 秒</option>
        <option value={30000}>30 秒</option>
      </select>
    </div>
  {/if}
</div>
```

- [ ] **Step 3: 运行测试验证**

Run: `npm run check`
Expected: 无 TypeScript 错误

- [ ] **Step 4: 手动测试**

1. 运行 `npm run tauri dev`
2. 打开一个笔记
3. 修改内容
4. 等待 5 秒，验证自动保存

- [ ] **Step 5: 提交**

```bash
git add src/App.svelte src/lib/SettingsPanel.svelte
git commit -m "feat: 实现自动保存笔记功能"
```

---

### Task 11: 实现编辑器字号设置

**Files:**
- Modify: `src/app.css`
- Modify: `src/lib/SettingsPanel.svelte`
- Modify: `src/lib/Editor.svelte`

- [ ] **Step 1: 修改 app.css 添加字号变量**

```css
/* src/app.css - 添加字号变量 */
:root, [data-theme="light"] {
  /* ... 其他变量 ... */
  --editor-font-size: 14px;
}
```

- [ ] **Step 2: 修改 SettingsPanel 添加字号设置**

```svelte
<!-- src/lib/SettingsPanel.svelte - 添加字号设置 -->
<div class="setting-item">
  <label class="setting-label">编辑器字号</label>
  <select
    class="setting-select"
    value={editorFontSize}
    onchange={(e) => onFontSizeChange(e.target.value)}
  >
    <option value="12">12px</option>
    <option value="14">14px</option>
    <option value="16">16px</option>
    <option value="18">18px</option>
    <option value="20">20px</option>
  </select>
</div>
```

- [ ] **Step 3: 修改 Editor.svelte 使用字号变量**

```typescript
// src/lib/Editor.svelte - 修改编辑器样式
:global(.cm-editor) {
  font-size: var(--editor-font-size);
}
```

- [ ] **Step 4: 运行测试验证**

Run: `npm run check`
Expected: 无 TypeScript 错误

- [ ] **Step 5: 手动测试**

1. 运行 `npm run tauri dev`
2. 打开设置面板
3. 修改编辑器字号为 18px
4. 验证编辑器文字大小变化

- [ ] **Step 6: 提交**

```bash
git add src/app.css src/lib/SettingsPanel.svelte src/lib/Editor.svelte
git commit -m "feat: 实现编辑器字号设置"
```

---

### Task 12: 实现显示文件扩展名设置

**Files:**
- Modify: `src/lib/SettingsPanel.svelte`
- Modify: `src/lib/NoteCard.svelte`

- [ ] **Step 1: 修改 NoteCard 添加扩展名显示逻辑**

```typescript
// src/lib/NoteCard.svelte - 添加 showExtension prop
let { note, isActive, onSelect, onContextMenu, isExternal = false, showExtension = false, ... }: {
  // ... 其他 props
  showExtension?: boolean;
} = $props();

// 修改显示名称
let displayName = $derived(showExtension ? note.name : note.name);
```

- [ ] **Step 2: 修改 SettingsPanel 添加扩展名设置**

```svelte
<!-- src/lib/SettingsPanel.svelte - 添加扩展名设置 -->
<div class="setting-item">
  <label class="setting-label">显示文件扩展名</label>
  <button
    class="toggle-btn"
    class:active={showExtension}
    onclick={() => onShowExtensionToggle(!showExtension)}
  >
    {showExtension ? '开' : '关'}
  </button>
</div>
```

- [ ] **Step 3: 运行测试验证**

Run: `npm run check`
Expected: 无 TypeScript 错误

- [ ] **Step 4: 手动测试**

1. 运行 `npm run tauri dev`
2. 打开设置面板
3. 开启"显示文件扩展名"
4. 验证侧边栏笔记名称显示 `.md`/`.txt` 后缀

- [ ] **Step 5: 提交**

```bash
git add src/lib/SettingsPanel.svelte src/lib/NoteCard.svelte
git commit -m "feat: 实现显示文件扩展名设置"
```

---

### Task 13: 实现拼写检查设置

**Files:**
- Modify: `src/lib/SettingsPanel.svelte`
- Modify: `src/lib/Editor.svelte`

- [ ] **Step 1: 修改 Editor.svelte 添加 spellcheck 属性**

```svelte
<!-- src/lib/Editor.svelte - 添加 spellcheck 属性 -->
<textarea
  bind:this={textareaRef}
  spellcheck={spellcheckEnabled}
  <!-- 其他属性 -->
></textarea>
```

- [ ] **Step 2: 修改 SettingsPanel 添加拼写检查设置**

```svelte
<!-- src/lib/SettingsPanel.svelte - 添加拼写检查设置 -->
<div class="setting-item">
  <label class="setting-label">拼写检查</label>
  <button
    class="toggle-btn"
    class:active={spellcheckEnabled}
    onclick={() => onSpellcheckToggle(!spellcheckEnabled)}
  >
    {spellcheckEnabled ? '开' : '关'}
  </button>
</div>
```

- [ ] **Step 3: 运行测试验证**

Run: `npm run check`
Expected: 无 TypeScript 错误

- [ ] **Step 4: 手动测试**

1. 运行 `npm run tauri dev`
2. 打开设置面板
3. 开启"拼写检查"
4. 在编辑器中输入拼写错误的单词，验证有波浪线提示

- [ ] **Step 5: 提交**

```bash
git add src/lib/SettingsPanel.svelte src/lib/Editor.svelte
git commit -m "feat: 实现拼写检查设置"
```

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
