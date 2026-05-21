<script lang="ts">
  import { onMount } from 'svelte';
  import { invoke } from '@tauri-apps/api/core';
  import Sidebar from './lib/Sidebar.svelte';
  import Editor from './lib/Editor.svelte';
  import StatusBar from './lib/StatusBar.svelte';
  import WelcomeScreen from './lib/WelcomeScreen.svelte';
  import { sortNotes } from './lib/workspace';
  import { generateNoteName } from './lib/note-utils';
  import type { NoteInfo, EditorStateInfo } from './lib/types';

  let workspacePath = $state<string | null>(null);
  let notes = $state<NoteInfo[]>([]);
  let selectedNote = $state<string | null>(null);
  let needsSetup = $state(false);
  let loading = $state(true);
  let editorState = $state<EditorStateInfo | null>(null);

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
    editorState = null;
  }

  async function handleNewNote(type: 'md' | 'txt') {
    if (!workspacePath) return;
    const existingNames = notes.map((n) => n.path.replace(/^.*[\\/]/, ''));
    const noteName = generateNoteName(existingNames, type);
    const sep = workspacePath.includes('\\') ? '\\' : '/';
    const fullPath = `${workspacePath}${sep}${noteName}`;
    try {
      await invoke('write_local_file', { path: fullPath, content: '' });
      await loadNotes();
      selectedNote = fullPath;
      editorState = null;
    } catch (e) {
      console.error('Failed to create new note:', e);
    }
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
    <Sidebar {notes} {selectedNote} onNoteSelect={handleNoteSelect} onNewNote={handleNewNote} />
    <div class="editor-panel">
      <main class="editor-area">
        {#if selectedNote && selectedNote.endsWith('.txt')}
          {#key selectedNote}
            <Editor path={selectedNote} onStateChange={(info) => editorState = info} />
          {/key}
        {:else if selectedNote && selectedNote.endsWith('.md')}
          <div class="placeholder">Markdown 编辑器即将实现</div>
        {:else}
          <div class="placeholder">选择一篇笔记开始编辑</div>
        {/if}
      </main>
      <StatusBar info={editorState} />
    </div>
  </div>
{/if}

<style>
  .app-layout {
    display: flex;
    height: 100%;
  }
  .editor-panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .editor-area {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #B0B0B0;
    font-size: 14px;
    overflow: hidden;
  }
  .placeholder {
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

