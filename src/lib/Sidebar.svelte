<script lang="ts">
  import type { NoteInfo } from './types';
  import { filterNotes } from './workspace';
  import NoteCard from './NoteCard.svelte';

  let { notes, selectedNote, onNoteSelect, onNewNote }: {
    notes: NoteInfo[];
    selectedNote: string | null;
    onNoteSelect: (path: string) => void;
    onNewNote: (type: 'md' | 'txt') => void;
  } = $props();

  let searchQuery = $state('');
  let showNewNoteMenu = $state(false);

  let filteredNotes = $derived(filterNotes(notes, searchQuery));

  function handleNewNote(type: 'md' | 'txt') {
    showNewNoteMenu = false;
    onNewNote(type);
  }
</script>

<aside>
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
  <div class="section-label">笔记</div>
  <div class="note-list">
    {#each filteredNotes as note (note.path)}
      <NoteCard {note} isActive={note.path === selectedNote} onSelect={onNoteSelect} />
    {/each}
  </div>
  {#if filteredNotes.length === 0}
    <div class="empty">无匹配笔记</div>
  {/if}
</aside>

<svelte:window onclick={(e) => { const target = e.target as HTMLElement; if (target && !target.closest('.new-note-wrapper')) showNewNoteMenu = false; }} />

<style>
  aside {
    width: 240px;
    min-width: 240px;
    height: 100%;
    background-color: #FAF7F2;
    display: flex;
    flex-direction: column;
    border-right: 1px solid #EBE8E0;
    overflow: hidden;
  }
  .sidebar-header {
    padding: 10px 12px 0;
  }
  .new-note-wrapper {
    position: relative;
  }
  .new-note-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    padding: 8px 12px;
    background-color: #2D2D2D;
    color: #FBF9F6;
    border: none;
    border-radius: 6px;
    font-size: 13px;
    font-family: inherit;
    cursor: pointer;
    transition: background-color 0.1s;
  }
  .new-note-btn:hover {
    background-color: #404040;
  }
  .dropdown-menu {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    margin-top: 4px;
    background: #FFFFFF;
    border: 1px solid #EBE8E0;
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
    color: #2D2D2D;
    cursor: pointer;
  }
  .dropdown-menu button:hover {
    background-color: #F3EFE9;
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
    top: 18px;
    color: #B0B0B0;
    pointer-events: none;
  }
  .search-box input {
    width: 100%;
    padding: 7px 10px 7px 28px;
    border: 1px solid #EBE8E0;
    border-radius: 6px;
    background: #FFFFFF;
    font-size: 13px;
    font-family: inherit;
    color: #2D2D2D;
    outline: none;
  }
  .search-box input::placeholder {
    color: #B0B0B0;
  }
  .search-box input:focus {
    border-color: #C0B8A8;
  }
  .section-label {
    padding: 8px 12px 4px;
    font-size: 11px;
    font-weight: 600;
    color: #B0B0B0;
    text-transform: uppercase;
    letter-spacing: 0.5px;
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
    color: #B0B0B0;
  }
</style>
