<script lang="ts">
  import { onMount } from 'svelte';
  import { invoke } from '@tauri-apps/api/core';
  import Sidebar from './lib/Sidebar.svelte';
  import Editor from './lib/Editor.svelte';
  import StatusBar from './lib/StatusBar.svelte';
  import WelcomeScreen from './lib/WelcomeScreen.svelte';
  import ViewModeSwitcher from './lib/ViewModeSwitcher.svelte';
  import Preview from './lib/Preview.svelte';
  import { renderMarkdown } from './lib/markdown-renderer';
  import { sortNotes } from './lib/workspace';
  import { generateNoteName, getNoteExtension, getNoteDir } from './lib/note-utils';
  import { getDefaultMode } from './lib/view-mode';
  import type { NoteInfo, EditorStateInfo } from './lib/types';
  import type { ViewMode } from './lib/types';

  let workspacePath = $state<string | null>(null);
  let notes = $state<NoteInfo[]>([]);
  let externalNotes = $state<NoteInfo[]>([]);
  let selectedNote = $state<string | null>(null);
  let needsSetup = $state(false);
  let loading = $state(true);
  let editorState = $state<EditorStateInfo | null>(null);
  let editorContent = $state('');
  let viewMode = $state<ViewMode>('edit');

  let previewHtml = $derived(renderMarkdown(editorContent, getFileType()));

  let previewTimer: ReturnType<typeof setTimeout> | null = null;
  let isFirstContentUpdate = true;

  function handleContentChange(content: string) {
    if (isFirstContentUpdate) {
      isFirstContentUpdate = false;
      editorContent = content;
      return;
    }
    if (previewTimer) clearTimeout(previewTimer);
    previewTimer = setTimeout(() => {
      editorContent = content;
    }, 150);
  }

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
    isFirstContentUpdate = true;
    const ext = path.endsWith('.md') ? 'md' : 'txt';
    viewMode = getDefaultMode(ext);
  }

  function handleViewModeChange(mode: ViewMode) {
    viewMode = mode;
  }

  function getFileType(): 'md' | 'txt' {
    if (!selectedNote) return 'txt';
    return selectedNote.endsWith('.md') ? 'md' : 'txt';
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
      isFirstContentUpdate = true;
    } catch (e) {
      console.error('Failed to create new note:', e);
    }
  }

  async function handleOpenExternalFile() {
    if (!workspacePath) return;
    try {
      const result = await invoke<string | null>('open_file_dialog');
      if (!result) return;
      const fileName = result.replace(/^.*[\\/]/, '');
      const sep = workspacePath.includes('\\') ? '\\' : '/';
      const destPath = `${workspacePath}${sep}${fileName}`;
      await invoke('copy_file', { src: result, dest: destPath });
      await loadNotes();
      selectedNote = destPath;
      editorState = null;
      isFirstContentUpdate = true;
    } catch (e) {
      console.error('Failed to import file:', e);
    }
  }

  async function handleRename(oldPath: string, newStem: string) {
    if (!workspacePath) return;
    const ext = getNoteExtension(oldPath);
    const dir = getNoteDir(oldPath);
    const sep = oldPath.includes('\\') ? '\\' : '/';
    const newPath = `${dir}${sep}${newStem}${ext}`;
    try {
      await invoke('rename_file', { oldPath, newPath });
      await loadNotes();
      if (selectedNote === oldPath) {
        selectedNote = newPath;
      }
    } catch (e) {
      console.error('Failed to rename file:', e);
    }
  }

  async function handleDelete(path: string) {
    if (!confirm('确定要删除此笔记吗？')) return;
    try {
      await invoke('delete_file', { path });
      if (selectedNote === path) {
        selectedNote = null;
      }
      await loadNotes();
    } catch (e) {
      console.error('Failed to delete file:', e);
    }
  }

  async function handleImportExternal(path: string) {
    if (!workspacePath) return;
    const fileName = path.replace(/^.*[\\/]/, '');
    const sep = workspacePath.includes('\\') ? '\\' : '/';
    const destPath = `${workspacePath}${sep}${fileName}`;
    try {
      await invoke('copy_file', { src: path, dest: destPath });
      await loadNotes();
      externalNotes = externalNotes.filter(n => n.path !== path);
      if (selectedNote === path) {
        selectedNote = destPath;
      }
    } catch (e) {
      console.error('Failed to import file:', e);
    }
  }

  function handleDismissExternal(path: string) {
    externalNotes = externalNotes.filter(n => n.path !== path);
    if (selectedNote === path) {
      selectedNote = null;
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
    <Sidebar
      {notes}
      {externalNotes}
      {selectedNote}
      onNoteSelect={handleNoteSelect}
      onNewNote={handleNewNote}
      onOpenFile={handleOpenExternalFile}
      onImportExternal={handleImportExternal}
      onDismissExternal={handleDismissExternal}
      onRename={handleRename}
      onDelete={handleDelete}
    />
    <div class="editor-panel">
      <main class="editor-area">
        {#if selectedNote}
          <div class="editor-header">
            <ViewModeSwitcher
              currentMode={viewMode}
              fileType={getFileType()}
              onModeChange={handleViewModeChange}
            />
          </div>
          <div class="editor-body" class:split-mode={viewMode === 'split'}>
            {#if viewMode === 'preview'}
              <Preview html={previewHtml} fileType={getFileType()} />
            {:else if viewMode === 'split'}
              {#key selectedNote}
                <div class="split-pane pane-editor">
                  <Editor
                    path={selectedNote}
                    mode={viewMode}
                    fileType={getFileType()}
                    onStateChange={(info) => editorState = info}
                    onContentChange={handleContentChange}
                  />
                </div>
                <div class="split-pane pane-preview">
                  <Preview html={previewHtml} fileType={getFileType()} />
                </div>
              {/key}
            {:else}
              {#key selectedNote}
                <Editor
                  path={selectedNote}
                  mode={viewMode}
                  fileType={getFileType()}
                  onStateChange={(info) => editorState = info}
                  onContentChange={handleContentChange}
                />
              {/key}
            {/if}
          </div>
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
    flex-direction: column;
    overflow: hidden;
  }
  .editor-header {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 8px;
    border-bottom: 1px solid #EBE8E0;
    background: #FAF8F4;
  }
  .editor-body {
    flex: 1;
    overflow: hidden;
  }
  .editor-body.split-mode {
    display: flex;
    flex-direction: row;
  }
  .split-pane {
    flex: 1;
    min-width: 0;
    overflow: hidden;
  }
  .pane-editor {
    border-right: 1px solid #EBE8E0;
  }
  .placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 1;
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
