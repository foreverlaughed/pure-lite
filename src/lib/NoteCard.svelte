<script lang="ts">
  import type { NoteInfo } from './types';
  import { getNoteExtension } from './note-utils';

  let { note, isActive, onSelect, onContextMenu, isExternal = false, showExtension = false, renamingPath = $bindable(null), onRequestRename, onRename, onCancelRename }: {
    note: NoteInfo;
    isActive: boolean;
    onSelect: (path: string) => void;
    onContextMenu?: (e: MouseEvent, path: string) => void;
    isExternal?: boolean;
    showExtension?: boolean;
    renamingPath?: string | null;
    onRequestRename?: (path: string) => void;
    onRename?: (oldPath: string, newStem: string) => void;
    onCancelRename?: () => void;
  } = $props();

  let displayName = $derived(showExtension ? `${note.name}${getNoteExtension(note.path)}` : note.name);

  let isRenaming = $derived(renamingPath === note.path);
  let renameValue = $state('');
  let inputRef: HTMLInputElement | undefined = $state();
  let lastClickTime = $state(0);
  let renameSubmitted = $state(false);

  $effect(() => {
    if (isRenaming) {
      renameValue = note.name;
      renameSubmitted = false;
    }
  });

  $effect(() => {
    if (isRenaming && inputRef) {
      inputRef.focus();
      inputRef.select();
    }
  });

  function handleClick() {
    const now = Date.now();
    const elapsed = now - lastClickTime;
    lastClickTime = now;
    onSelect(note.path);
    if (!isExternal && elapsed > 200 && elapsed < 800) {
      onRequestRename?.(note.path);
    }
  }

  function handleInputClick(e: MouseEvent) {
    e.stopPropagation();
  }

  function handleInputKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitRename();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelRename();
    }
  }

  function handleInputBlur() {
    submitRename();
  }

  function submitRename() {
    if (renameSubmitted) return;
    renameSubmitted = true;
    const trimmed = renameValue.trim();
    if (!trimmed || trimmed === note.name) {
      cancelRename();
      return;
    }
    onRename?.(note.path, trimmed);
  }

  function cancelRename() {
    onCancelRename?.();
  }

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

  let truncatedPreview = $derived(
    note.first_line.length > 80
      ? note.first_line.slice(0, 80) + '...'
      : note.first_line
  );

  function handleContextMenu(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    onContextMenu?.(e, note.path);
  }
</script>

<button
  class="note-card"
  class:active={isActive}
  class:renaming={isRenaming}
  onclick={handleClick}
  oncontextmenu={handleContextMenu}
>
  {#if isRenaming}
    <div class="rename-input-wrapper" role="presentation" onclick={handleInputClick}>
      <input
        bind:this={inputRef}
        type="text"
        bind:value={renameValue}
        onkeydown={handleInputKeydown}
        onblur={handleInputBlur}
      />
    </div>
  {:else}
    <div class="title">{displayName}</div>
  {/if}
  {#if truncatedPreview}
    <div class="preview">{truncatedPreview}</div>
  {/if}
  <div class="meta">
    <span class="date">{formatRelativeTime(note.modified_at)}</span>
    <span class="words">{note.word_count} 字</span>
  </div>
</button>

<style>
  .note-card {
    width: 100%;
    text-align: left;
    padding: 10px 12px;
    border: none;
    background: transparent;
    cursor: pointer;
    border-radius: 6px;
    font-family: inherit;
    transition: background-color 0.1s;
  }
  .note-card:hover {
    background-color: var(--hover-bg);
  }
  .note-card.active {
    background-color: var(--hover-bg);
  }
  .note-card.renaming {
    background-color: var(--hover-bg);
  }
  .title {
    font-weight: 700;
    font-size: 14px;
    color: var(--text-primary);
    margin-bottom: 2px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .rename-input-wrapper {
    margin-bottom: 2px;
  }
  .rename-input-wrapper input {
    width: 100%;
    padding: 2px 4px;
    font-size: 14px;
    font-weight: 700;
    font-family: inherit;
    color: var(--text-primary);
    border: 1px solid var(--border-focus);
    border-radius: 4px;
    background: var(--bg-input);
    outline: none;
    box-sizing: border-box;
  }
  .preview {
    font-size: 12px;
    color: var(--text-secondary);
    margin-bottom: 4px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .meta {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
    color: var(--text-muted);
  }
</style>
