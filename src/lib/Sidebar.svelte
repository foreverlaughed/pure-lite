<script lang="ts">
  import type { NoteInfo } from './types';
  import { filterNotes } from './workspace';
  import NoteCard from './NoteCard.svelte';
  import ContextMenu from './ContextMenu.svelte';
  import { invoke } from '@tauri-apps/api/core';

  let { notes, externalNotes = [], selectedNote, workspacePath = '', isCollapsed = false, showExtension = false, onNoteSelect, onNewNote, onOpenFile, onImportExternal, onDismissExternal, onRename, onDelete, onExport }: {
    notes: NoteInfo[];
    externalNotes?: NoteInfo[];
    selectedNote: string | null;
    workspacePath?: string;
    isCollapsed?: boolean;
    showExtension?: boolean;
    onNoteSelect: (path: string) => void;
    onNewNote: (type: 'md' | 'txt') => void;
    onOpenFile: () => void;
    onImportExternal: (path: string) => void;
    onDismissExternal: (path: string) => void;
    onRename?: (oldPath: string, newStem: string) => void;
    onDelete?: (path: string) => void;
    onExport?: (path: string) => void;
  } = $props();

  let searchQuery = $state('');
  let showNewNoteMenu = $state(false);
  let renamingPath = $state<string | null>(null);

  let filteredWorkspaceNotes = $derived(filterNotes(notes, searchQuery));
  let filteredExternalNotes = $derived(filterNotes(externalNotes, searchQuery));

  let contextMenu = $state<{
    x: number;
    y: number;
    path: string;
    isExternal: boolean;
  } | null>(null);

  function handleNewNote(type: 'md' | 'txt') {
    showNewNoteMenu = false;
    onNewNote(type);
  }

  function handleContextMenu(e: MouseEvent, path: string) {
    contextMenu = {
      x: e.clientX,
      y: e.clientY,
      path,
      isExternal: externalNotes.some(n => n.path === path),
    };
  }

  function closeContextMenu() {
    contextMenu = null;
  }

  function handleRenameRequest(path: string) {
    renamingPath = path || null;
  }

  function handleCancelRename() {
    renamingPath = null;
  }

  function handleRename(oldPath: string, newStem: string) {
    renamingPath = null;
    onRename?.(oldPath, newStem);
  }

  let dragOver = $state(false);

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    dragOver = true;
  }

  function handleDragLeave() {
    dragOver = false;
  }

  async function handleDrop(e: DragEvent) {
    e.preventDefault();
    dragOver = false;
    const files = Array.from(e.dataTransfer?.files || []);
    const textMdFiles = files.filter(f => f.name.endsWith('.txt') || f.name.endsWith('.md'));
    if (textMdFiles.length === 0) return;
    let lastPath = '';
    for (const file of textMdFiles) {
      try {
        const content = await file.text();
        const sep = workspacePath.includes('\\') ? '\\' : '/';
        const destPath = `${workspacePath}${sep}${file.name}`;
        await invoke('write_local_file', { path: destPath, content });
        lastPath = destPath;
      } catch (e) {
        console.error('Drop import failed:', e);
      }
    }
    window.dispatchEvent(new CustomEvent('sujian:notes-imported'));
    if (lastPath) {
      onNoteSelect(lastPath);
    }
  }
</script>

<aside
  class:drop-target={dragOver}
  class:collapsed={isCollapsed}
  ondragover={handleDragOver}
  ondragleave={handleDragLeave}
  ondrop={handleDrop}
>
  <div class="sidebar-content">
    <div class="sidebar-header">
      <div class="new-note-wrapper">
        <button class="new-note-btn" onclick={() => showNewNoteMenu = !showNewNoteMenu}>
          <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
            <path d="M8 2v12M2 8h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          新建笔记
        </button>
        {#if showNewNoteMenu}
          <div class="dropdown-menu" role="menu">
            <button role="menuitem" onclick={() => handleNewNote('md')}>
              新建 Markdown
            </button>
            <button role="menuitem" onclick={() => handleNewNote('txt')}>
              新建纯文本
            </button>
          </div>
        {/if}
      </div>
      <button class="import-btn" onclick={onOpenFile}>
        <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
          <path d="M2 8v5a1 1 0 001 1h10a1 1 0 001-1V8M4 5l4-3 4 3M8 2v8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        导入
      </button>
    </div>
    <div class="search-box">
      <svg class="search-icon" viewBox="0 0 16 16" fill="none" width="14" height="14">
        <circle cx="6.5" cy="6.5" r="5" stroke="currentColor" stroke-width="1.5"/>
        <path d="M10.5 10.5L14.5 14.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
      <input
        type="text"
        placeholder="搜索笔记..."
        bind:value={searchQuery}
      />
    </div>
    {#if filteredWorkspaceNotes.length > 0}
      <div class="section-label">笔记</div>
      <div class="note-list">
        {#each filteredWorkspaceNotes as note (note.path)}
          <NoteCard {note} isActive={note.path === selectedNote} onSelect={onNoteSelect} onContextMenu={handleContextMenu} isExternal={false} {showExtension} {renamingPath} onRequestRename={handleRenameRequest} onRename={handleRename} onCancelRename={handleCancelRename} />
        {/each}
      </div>
    {/if}
    {#if filteredExternalNotes.length > 0}
      <div class="section-divider"></div>
      <div class="section-label">打开的文件</div>
      <div class="note-list">
        {#each filteredExternalNotes as note (note.path)}
          <NoteCard {note} isActive={note.path === selectedNote} onSelect={onNoteSelect} onContextMenu={handleContextMenu} isExternal={true} {showExtension} {renamingPath} onRequestRename={handleRenameRequest} onRename={handleRename} onCancelRename={handleCancelRename} />
        {/each}
      </div>
    {/if}
    {#if filteredWorkspaceNotes.length === 0 && filteredExternalNotes.length === 0}
      <div class="empty">无匹配笔记</div>
    {/if}
  </div>
</aside>

{#if contextMenu}
  {@const menu = contextMenu}
  <ContextMenu
    x={menu.x}
    y={menu.y}
    items={menu.isExternal
      ? [
          { label: '导入到工作区', action: () => onImportExternal(menu.path) },
          { label: '从列表移除', action: () => onDismissExternal(menu.path) },
        ]
      : [
          { label: '导出', action: () => onExport?.(menu.path) },
          { label: '重命名', action: () => { renamingPath = menu.path; } },
          { label: '删除', action: () => onDelete?.(menu.path) },
        ]
    }
    onClose={closeContextMenu}
  />
{/if}

<svelte:window onclick={(e) => { const target = e.target as HTMLElement; if (target && !target.closest('.new-note-wrapper')) showNewNoteMenu = false; }} />

<style>
  aside {
    width: 240px;
    min-width: 240px;
    height: 100%;
    background-color: var(--bg-sidebar);
    display: flex;
    flex-direction: column;
    border-right: 1px solid var(--border-color);
    overflow: hidden;
    transition: width 200ms ease, min-width 200ms ease, border-color 200ms ease, background-color 0.15s;
  }
  aside.collapsed {
    width: 0;
    min-width: 0;
    border-right: none;
    overflow: hidden;
  }
  .sidebar-content {
    width: 240px;
    min-width: 240px;
    height: 100%;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
  }
  aside.drop-target {
    background-color: var(--active-bg);
    outline: 2px dashed var(--border-focus);
    outline-offset: -2px;
  }
  .sidebar-header {
    padding: 10px 12px 0;
    display: flex;
    gap: 6px;
  }
  .new-note-wrapper {
    position: relative;
    flex: 1;
  }
  .new-note-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    padding: 8px 12px;
    background-color: var(--bg-btn-primary);
    color: var(--text-btn-primary);
    border: none;
    border-radius: 6px;
    font-size: 13px;
    font-family: inherit;
    cursor: pointer;
    transition: background-color 0.1s;
  }
  .new-note-btn:hover {
    background-color: var(--bg-btn-hover);
  }
  .import-btn {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 8px 10px;
    background-color: transparent;
    color: var(--text-primary);
    border: 1px solid var(--border-light);
    border-radius: 6px;
    font-size: 13px;
    font-family: inherit;
    cursor: pointer;
    transition: background-color 0.1s;
    white-space: nowrap;
  }
  .import-btn:hover {
    background-color: var(--hover-bg);
  }
  .dropdown-menu {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    margin-top: 4px;
    background: var(--bg-input);
    border: 1px solid var(--border-color);
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
    z-index: 10;
    overflow: hidden;
  }
  .dropdown-menu button {
    display: block;
    width: 100%;
    padding: 9px 12px;
    text-align: left;
    background: none;
    border: none;
    font-size: 13px;
    font-family: inherit;
    color: var(--text-primary);
    cursor: pointer;
  }
  .dropdown-menu button:hover {
    background-color: var(--hover-bg);
  }
  .search-box {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 12px 12px 8px;
    position: relative;
  }
  .search-icon {
    position: absolute;
    left: 18px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--text-muted);
    pointer-events: none;
  }
  .search-box input {
    width: 100%;
    padding: 7px 10px 7px 28px;
    border: 1px solid var(--border-color);
    border-radius: 6px;
    background: var(--bg-input);
    font-size: 13px;
    font-family: inherit;
    color: var(--text-primary);
    outline: none;
  }
  .search-box input::placeholder {
    color: var(--text-muted);
  }
  .search-box input:focus {
    border-color: var(--border-focus);
  }
  .section-label {
    padding: 8px 12px 4px;
    font-size: 11px;
    font-weight: 600;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .section-divider {
    height: 1px;
    background-color: var(--border-color);
    margin: 4px 12px;
  }
  .note-list {
    flex: 1;
    overflow-y: auto;
    padding: 4px 8px;
  }
  .empty {
    padding: 24px 12px;
    text-align: center;
    font-size: 13px;
    color: var(--text-muted);
  }
</style>
