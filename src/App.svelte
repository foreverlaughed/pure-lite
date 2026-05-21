<script lang="ts">
  import { onMount } from 'svelte';
  import { invoke } from '@tauri-apps/api/core';
  import Sidebar from './lib/Sidebar.svelte';
  import WelcomeScreen from './lib/WelcomeScreen.svelte';
  import { sortNotes } from './lib/workspace';
  import type { NoteInfo } from './lib/types';

  let workspacePath = $state<string | null>(null);
  let notes = $state<NoteInfo[]>([]);
  let selectedNote = $state<string | null>(null);
  let needsSetup = $state(false);
  let loading = $state(true);

  onMount(async () => {
    const saved = localStorage.getItem('workspace-path');
    if (saved) {
      workspacePath = saved;
      await loadNotes();
    } else {
      needsSetup = true;
      loading = false;
    }
  });

  async function loadNotes() {
    if (!workspacePath) return;
    try {
      const result = await invoke<NoteInfo[]>('get_workspace_notes', { dir: workspacePath });
      if (result.length === 0) {
        const welcomeContent = `# 欢迎使用素简

素简是一款轻量级的本地优先文本编辑器，支持 Markdown 和纯文本文件。

## 使用方法

- **新建笔记**: \`Ctrl+N\` 创建新笔记
- **打开文件**: 点击顶部菜单打开外部文件
- **搜索**: 使用侧边栏搜索框快速查找笔记

祝您使用愉快！`;
        await invoke('write_local_file', {
          path: `${workspacePath}/欢迎使用素简.md`,
          content: welcomeContent,
        });
        const updated = await invoke<NoteInfo[]>('get_workspace_notes', { dir: workspacePath });
        notes = sortNotes(updated);
      } else {
        notes = sortNotes(result);
      }
    } catch (e) {
      console.error('Failed to load notes:', e);
      localStorage.removeItem('workspace-path');
      needsSetup = true;
      loading = false;
      return;
    }
    loading = false;
  }

  async function handleSetup(path: string) {
    workspacePath = path;
    localStorage.setItem('workspace-path', path);
    needsSetup = false;
    await loadNotes();
  }

  function handleNoteSelect(path: string) {
    selectedNote = path;
  }
</script>

{#if loading}
  <div class="loading-screen">
    <h1 class="logo">素简</h1>
    <p class="loading-text">正在加载工作区...</p>
  </div>
{:else if needsSetup}
  <WelcomeScreen onSelect={handleSetup} />
{:else}
  <div class="app-layout">
    <Sidebar {notes} {selectedNote} onNoteSelect={handleNoteSelect} />
    <main class="editor-area">
      <!-- 编辑器将在后续任务中实现 -->
    </main>
  </div>
{/if}

<style>
  .app-layout {
    display: flex;
    height: 100%;
  }
  .editor-area {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #B0B0B0;
    font-size: 14px;
  }
  .loading-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
  }
  .logo {
    font-size: 48px;
    font-weight: 300;
    color: #2D2D2D;
    margin-bottom: 8px;
  }
  .loading-text {
    font-size: 14px;
    color: #B0B0B0;
  }
</style>
