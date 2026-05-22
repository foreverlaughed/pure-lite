<script lang="ts">
  import ViewModeSwitcher from './ViewModeSwitcher.svelte';
  import type { ViewMode } from './types';

  let {
    selectedNote,
    fileName,
    wordCount,
    isSaved,
    lastSaveTime,
    viewMode,
    fileType,
    onRename,
    onViewModeChange,
  }: {
    selectedNote: string | null;
    fileName: string;
    wordCount: number;
    isSaved: boolean;
    lastSaveTime: number | null;
    viewMode: ViewMode;
    fileType: 'md' | 'txt';
    onRename: (oldPath: string, newStem: string) => void;
    onViewModeChange: (mode: ViewMode) => void;
  } = $props();

  let isRenaming = $state(false);
  let renameValue = $state('');
  let inputRef: HTMLInputElement | undefined = $state();
  let renameSubmitted = $state(false);

  $effect(() => {
    if (isRenaming && inputRef) {
      inputRef.focus();
      inputRef.select();
    }
  });

  function handleFileNameClick() {
    if (!selectedNote) return;
    renameValue = fileName;
    renameSubmitted = false;
    isRenaming = true;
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
    if (!trimmed || trimmed === fileName) {
      cancelRename();
      return;
    }
    if (selectedNote) {
      isRenaming = false;
      onRename(selectedNote, trimmed);
    }
  }

  function cancelRename() {
    isRenaming = false;
  }

  function formatSaveTime(ts: number): string {
    const d = new Date(ts);
    const h = d.getHours().toString().padStart(2, '0');
    const m = d.getMinutes().toString().padStart(2, '0');
    return `${h}:${m}`;
  }
</script>

<div class="info-bar">
  <div class="info-left">
    {#if isRenaming}
      <div class="rename-wrapper">
        <input
          bind:this={inputRef}
          type="text"
          bind:value={renameValue}
          onkeydown={handleInputKeydown}
          onblur={handleInputBlur}
        />
      </div>
    {:else}
      <button class="file-name" onclick={handleFileNameClick} disabled={!selectedNote}>
        {fileName || '无标题笔记'}
      </button>
    {/if}
  </div>

  <div class="info-center">
    {#if selectedNote && fileType === 'md'}
      <ViewModeSwitcher currentMode={viewMode} {fileType} onModeChange={onViewModeChange} />
    {/if}
  </div>

  <div class="info-right">
    {#if selectedNote}
      <span class="info-separator">|</span>
      {#if lastSaveTime}
        <span class="info-item">{formatSaveTime(lastSaveTime)} 保存</span>
      {/if}
      <span class="info-item">{wordCount} 字</span>
      <span class="info-item save-status" class:saved={isSaved}>
        {isSaved ? '已保存' : '未保存'}
      </span>
    {/if}
  </div>
</div>

<style>
  .info-bar {
    display: flex;
    align-items: center;
    padding: 6px 16px;
    background: var(--bg-primary);
    border-bottom: 1px solid var(--border-color);
    gap: 12px;
    min-height: 34px;
  }
  .info-left {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
  }
  .info-center {
    display: flex;
    align-items: center;
  }
  .info-right {
    display: flex;
    align-items: center;
    gap: 8px;
    white-space: nowrap;
    min-width: 0;
  }
  .file-name {
    background: none;
    border: none;
    padding: 2px 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--text-primary);
    cursor: pointer;
    font-family: inherit;
    border-radius: 4px;
    transition: background-color 0.1s;
    max-width: 300px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .file-name:hover:not(:disabled) {
    background: var(--hover-bg);
  }
  .file-name:disabled {
    cursor: default;
    color: var(--text-muted);
    font-weight: 400;
  }
  .rename-wrapper {
    padding: 2px 6px;
  }
  .rename-wrapper input {
    width: 200px;
    padding: 2px 4px;
    font-size: 13px;
    font-weight: 600;
    font-family: inherit;
    color: var(--text-primary);
    border: 1px solid var(--border-focus);
    border-radius: 4px;
    background: var(--bg-input);
    outline: none;
    box-sizing: border-box;
  }
  .info-separator {
    color: var(--border-light);
    font-size: 12px;
  }
  .info-item {
    font-size: 12px;
    color: var(--text-secondary);
  }
  .save-status {
    color: var(--text-muted);
  }
  .save-status.saved {
    color: #7A9A6A;
  }
</style>
