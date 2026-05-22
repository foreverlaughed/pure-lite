<script lang="ts">
  import { onMount } from 'svelte';
  import { invoke } from '@tauri-apps/api/core';
  import TitleBar from './lib/TitleBar.svelte';
  import Sidebar from './lib/Sidebar.svelte';
import Editor from './lib/Editor.svelte';
import WysiwygEditor from './lib/WysiwygEditor.svelte';
import StatusBar from './lib/StatusBar.svelte';
import WelcomeScreen from './lib/WelcomeScreen.svelte';
import EditorInfoBar from './lib/EditorInfoBar.svelte';
import MarkdownRenderer from './lib/MarkdownRenderer.svelte';
  import { countWords } from './lib/word-count';
  import { sortNotes } from './lib/workspace';
  import { generateNoteName, getNoteExtension, getNoteDir } from './lib/note-utils';
  import { getDefaultMode, getAvailableModes } from './lib/view-mode';
  import { getCurrentWindow, LogicalPosition, LogicalSize } from '@tauri-apps/api/window';
  import { loadSession, saveSession, saveWindowState, loadWindowState } from './lib/session';
  import { createFileConflictWatcher } from './lib/file-conflict';
  import SettingsPanel from './lib/SettingsPanel.svelte';
  import { PRESET_FONTS, DEFAULT_FONT, FONT_STORAGE_KEY, loadImportedFonts, saveImportedFont, deleteImportedFont, injectFontFace, removeFontFace, MAX_FONT_SIZE } from './lib/fonts';
  import type { ImportedFont } from './lib/fonts';
  import type { NoteInfo, EditorStateInfo } from './lib/types';
  import type { ViewMode } from './lib/types';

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

  let workspacePath = $state<string | null>(null);
  let notes = $state<NoteInfo[]>([]);
  let externalNotes = $state<NoteInfo[]>([]);
  let selectedNote = $state<string | null>(null);
  let needsSetup = $state(false);
  let loading = $state(true);
  let editorState = $state<EditorStateInfo | null>(null);
  let editorContent = $state('');
  let isSidebarCollapsed = $state(false);
  let lastSavedContent = $state('');
  let lastSaveTime = $state<number | null>(null);
  let editorUndo: (() => void) | null = $state(null);
  let viewMode = $state<ViewMode>('edit');
  let latestContent = $state('');
  let showExtension = $state(false);
  let spellcheckEnabled = $state(true);
  let isSettingsOpen = $state(false);
  let pendingNoteSelect = $state<string | null>(null);
  let unsavedDialog = $state(false);
  let lastSavedNotePath = $state<string | null>(null);

  let autoSaveEnabled = $state(true);
  let autoSaveInterval = $state(5000);
  let editorFontSize = $state('14');
  let editorFont = $state(DEFAULT_FONT);
  let importedFonts = $state<ImportedFont[]>([]);

  let currentFileName = $derived(selectedNote ? selectedNote.replace(/^.*[\\/]/, '').replace(/\.[^.]+$/, '') : '');
  let currentWordCount = $derived(countWords(latestContent));
  let isSaved = $derived(latestContent === lastSavedContent);

  let previewTimer: ReturnType<typeof setTimeout> | null = null;
  let autoSaveTimer: ReturnType<typeof setTimeout> | null = null;
  let isFirstContentUpdate = true;
  let forceSaveEditor: (() => void) | null = null;
  let editorDragOver = $state(false);
  let conflictDialog = $state<{ path: string; resolve: (choice: 'reload' | 'keep') => void } | null>(null);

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

    if (autoSaveEnabled && !isSaved) {
      if (autoSaveTimer) clearTimeout(autoSaveTimer);
      autoSaveTimer = setTimeout(() => {
        handleForceSave();
      }, autoSaveInterval);
    }
  }

  function handleSaved() {
    lastSavedContent = latestContent;
    lastSaveTime = Date.now();
    
    const targetPath = lastSavedNotePath || selectedNote;
    if (targetPath) {
      notes = notes.map(note => {
        if (note.path === targetPath) {
          return {
            ...note,
            content: latestContent,
            first_line: latestContent.split('\n').find(l => l.trim()) || '',
            word_count: countWords(latestContent),
            modified_at: Math.floor(Date.now() / 1000),
          };
        }
        return note;
      });
    }
    lastSavedNotePath = null;
  }

  function handleRegisterUndo(fn: () => void) {
    editorUndo = fn;
  }

  function handleUndo() {
    editorUndo?.();
  }

  function handleToggleSidebar() {
    isSidebarCollapsed = !isSidebarCollapsed;
    saveSession({ sidebarCollapsed: isSidebarCollapsed });
  }

  function handleDeleteCurrent() {
    if (selectedNote) {
      handleDelete(selectedNote);
    }
  }

  function handleOpenSettings() {
    isSettingsOpen = !isSettingsOpen;
  }

  function handleAutoSaveToggle(enabled: boolean) {
    autoSaveEnabled = enabled;
    localStorage.setItem('sujian-auto-save', enabled.toString());
    
    // Clear the auto-save timer when disabled
    if (!enabled && autoSaveTimer) {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = null;
    }
  }

  function handleAutoSaveIntervalChange(interval: number) {
    autoSaveInterval = interval;
    localStorage.setItem('sujian-auto-save-interval', interval.toString());
    
    // Clear the existing timer to use the new interval on next content change
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = null;
    }
  }

  function handleShowExtensionToggle(enabled: boolean) {
    showExtension = enabled;
    localStorage.setItem('sujian-show-extension', enabled.toString());
  }

  function handleSpellcheckToggle(enabled: boolean) {
    spellcheckEnabled = enabled;
    localStorage.setItem('sujian-spellcheck', enabled.toString());
  }

  function handleFontSizeChange(size: string) {
    editorFontSize = size;
    localStorage.setItem('sujian-editor-font-size', size);
    document.documentElement.style.setProperty('--editor-font-size', size + 'px');
  }

  function handleFontChange(font: string) {
    editorFont = font;
    localStorage.setItem(FONT_STORAGE_KEY, font);
  }

  function handleImportFont() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.ttf,.otf,.woff';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      if (file.size > MAX_FONT_SIZE) {
        alert(`字体文件过大，最大允许 ${MAX_FONT_SIZE / 1024}KB`);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        const type = file.name.endsWith('.ttf') ? 'truetype' : file.name.endsWith('.otf') ? 'opentype' : 'woff';
        const name = file.name.replace(/\.[^.]+$/, '');
        saveImportedFont(name, base64, type);
        injectFontFace(name, base64, type);
        importedFonts = loadImportedFonts();
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  function handleDeleteImportedFont(name: string) {
    removeFontFace(name);
    deleteImportedFont(name);
    importedFonts = loadImportedFonts();
    if (editorFont === name) {
      editorFont = DEFAULT_FONT;
      localStorage.setItem(FONT_STORAGE_KEY, DEFAULT_FONT);
    }
  }

  async function handleChangeWorkspace() {
    isSettingsOpen = false;
    try {
      const result = await invoke<string | null>('pick_directory');
      if (result) {
        workspacePath = result;
        saveSession({ lastNote: null, workspacePath: result });
        await loadNotes();
      }
    } catch (e) {
      console.error('Failed to pick directory:', e);
    }
  }

  const conflictWatcher = createFileConflictWatcher((path, resolve) => {
    conflictDialog = { path, resolve };
  });

  onMount(async () => {
    const savedTheme = localStorage.getItem('sujian-theme') as 'light' | 'dark' | 'system' | null;
    applyTheme(savedTheme ?? 'system');

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (theme === 'system') {
        applyTheme('system');
      }
    });

    const savedAutoSave = localStorage.getItem('sujian-auto-save');
    autoSaveEnabled = savedAutoSave !== 'false';
    const savedInterval = localStorage.getItem('sujian-auto-save-interval');
    autoSaveInterval = savedInterval ? parseInt(savedInterval) : 5000;
    const savedShowExtension = localStorage.getItem('sujian-show-extension');
    showExtension = savedShowExtension === 'true';
    const savedSpellcheck = localStorage.getItem('sujian-spellcheck');
    spellcheckEnabled = savedSpellcheck !== 'false';
    const savedFontSize = localStorage.getItem('sujian-editor-font-size');
    editorFontSize = savedFontSize ?? '14';
    document.documentElement.style.setProperty('--editor-font-size', editorFontSize + 'px');
    const savedFont = localStorage.getItem(FONT_STORAGE_KEY);
    if (savedFont && PRESET_FONTS.some(f => f.name === savedFont)) {
      editorFont = savedFont;
    }
    importedFonts = loadImportedFonts();
    importedFonts.forEach(f => injectFontFace(f.name, f.base64, f.type));

    const session = loadSession();
    isSidebarCollapsed = session.sidebarCollapsed ?? false;
    if (session.workspacePath) {
      workspacePath = session.workspacePath;
      await loadNotes();
      if (session.lastNote && notes.some(n => n.path === session.lastNote)) {
        selectedNote = session.lastNote;
        editorState = null;
        isFirstContentUpdate = true;
        const ext = session.lastNote.endsWith('.md') ? 'md' : 'txt';
        viewMode = getDefaultMode(ext);
      }
    } else {
      needsSetup = true;
      loading = false;
    }

    try {
      const winState = loadWindowState();
      if (winState) {
        const win = getCurrentWindow();
        await win.setPosition(new LogicalPosition(winState.x, winState.y));
        await win.setSize(new LogicalSize(winState.width, winState.height));
      }
    } catch (e) {
      console.error('Failed to restore window state:', e);
    }

    try {
      const win = getCurrentWindow();
      win.onCloseRequested(async () => {
        await persistWindowState();
      });
    } catch {
    }

    window.addEventListener('sujian:notes-imported', () => { loadNotes(); });
    window.addEventListener('sujian:force-reload', (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.path && selectedNote === detail.path) {
        handleReloadCurrentNote();
      }
    });
  });

  async function loadNotes() {
    if (!workspacePath) return;
    try {
      const result = await invoke<NoteInfo[]>('get_workspace_notes', { dir: workspacePath });
      if (result.length === 0) {
        const welcomeContent = `# 欢迎使用素简

素简是一款轻量级的本地优先文本编辑器，支持 Markdown 和纯文本笔记。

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
    saveSession({ lastNote: null, workspacePath: path });
    needsSetup = false;
    await loadNotes();
  }

  function doSelectNote(path: string) {
    latestContent = '';
    selectedNote = path;
    editorState = null;
    isFirstContentUpdate = true;
    const ext = path.endsWith('.md') ? 'md' : 'txt';
    viewMode = getDefaultMode(ext);
    saveSession({ lastNote: path, workspacePath });
    conflictWatcher.watch(path, () => latestContent);
  }

  function handleNoteSelect(path: string) {
    if (!isSaved && selectedNote && path !== selectedNote) {
      pendingNoteSelect = path;
      unsavedDialog = true;
      return;
    }
    doSelectNote(path);
  }

  function handleUnsavedChoice(choice: 'save' | 'discard' | 'cancel') {
    if (choice === 'cancel') {
      pendingNoteSelect = null;
      unsavedDialog = false;
      return;
    }
    if (choice === 'save') {
      handleForceSave();
    }
    if (pendingNoteSelect) {
      doSelectNote(pendingNoteSelect);
      pendingNoteSelect = null;
    }
    unsavedDialog = false;
  }

  function handleViewModeChange(mode: ViewMode) {
    viewMode = mode;
  }

  function handleRegisterForceSave(fn: () => void) {
    forceSaveEditor = fn;
  }

  function handleForceSave() {
    lastSavedNotePath = selectedNote;
    if (forceSaveEditor) {
      forceSaveEditor();
      conflictWatcher.markSafe();
    }
  }

  function handleCycleViewMode() {
    if (getFileType() !== 'md') return;
    const modes = getAvailableModes('md');
    const idx = modes.indexOf(viewMode);
    viewMode = modes[(idx + 1) % modes.length];
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.ctrlKey && e.key === 'n') {
      e.preventDefault();
      handleNewNote('md');
    }
    if (e.ctrlKey && e.key === 's') {
      e.preventDefault();
      handleForceSave();
    }
    if (e.ctrlKey && e.key === 'Tab') {
      e.preventDefault();
      handleCycleViewMode();
    }
    if (e.ctrlKey && e.key === 'b' && viewMode !== 'wysiwyg') {
      e.preventDefault();
      handleToggleSidebar();
    }
    if (e.ctrlKey && e.key === ',') {
      e.preventDefault();
      handleOpenSettings();
    }
  }

  function handleConflictChoice(choice: 'reload' | 'keep') {
    if (!conflictDialog) return;
    conflictDialog.resolve(choice);
    conflictDialog = null;
    if (choice === 'reload') {
      handleReloadCurrentNote();
    }
  }

  async function handleReloadCurrentNote() {
    if (!selectedNote) return;
    try {
      const content = await invoke<string>('read_local_file', { path: selectedNote });
      latestContent = content;
      editorContent = content;
      isFirstContentUpdate = true;
    } catch (e) {
      console.error('Failed to reload file:', e);
    }
  }

  async function persistWindowState() {
    try {
      const win = getCurrentWindow();
      const pos = await win.outerPosition();
      const size = await win.outerSize();
      saveWindowState({ x: pos.x, y: pos.y, width: size.width, height: size.height });
    } catch {
    }
  }

  function getFileType(): 'md' | 'txt' {
    return selectedNote?.endsWith('.md') ? 'md' : 'txt';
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

  async function handleImportExternal(path: string) {
    if (!workspacePath) return;
    const fileName = path.replace(/^.*[\\/]/, '');
    const sep = workspacePath.includes('\\') ? '\\' : '/';
    const destPath = `${workspacePath}${sep}${fileName}`;
    try {
      await invoke('copy_file', { src: path, dest: destPath });
      externalNotes = externalNotes.filter(n => n.path !== path);
      await loadNotes();
      selectedNote = destPath;
      editorState = null;
      isFirstContentUpdate = true;
    } catch (e) {
      console.error('Failed to import external file:', e);
    }
  }

  function handleDismissExternal(path: string) {
    externalNotes = externalNotes.filter(n => n.path !== path);
    if (selectedNote === path) {
      selectedNote = null;
      editorState = null;
    }
  }

  async function handleRename(oldPath: string, newName: string) {
    if (!workspacePath) return;
    const dir = getNoteDir(oldPath);
    const ext = getNoteExtension(oldPath);
    const sep = workspacePath.includes('\\') ? '\\' : '/';
    const newPath = `${dir}${sep}${newName}${ext}`;
    try {
      await invoke('rename_file', { oldPath, newPath });
      if (selectedNote === oldPath) {
        selectedNote = newPath;
      }
      await loadNotes();
    } catch (e) {
      console.error('Failed to rename file:', e);
    }
  }

  let deleteConfirmDialog = $state<{ path: string; name: string; resolve: (confirmed: boolean) => void } | null>(null);

  async function handleDelete(path: string) {
    const name = path.replace(/^.*[\\/]/, '');
    const confirmed = await new Promise<boolean>((resolve) => {
      deleteConfirmDialog = { path, name, resolve };
    });
    if (!confirmed) return;
    try {
      await invoke('delete_file', { path });
      if (selectedNote === path) {
        selectedNote = null;
        editorState = null;
      }
      await loadNotes();
    } catch (e) {
      console.error('Failed to delete file:', e);
    }
  }

  function handleDeleteChoice(confirmed: boolean) {
    deleteConfirmDialog?.resolve(confirmed);
    deleteConfirmDialog = null;
  }

  let exportFormatDialog = $state<{ resolve: (convert: boolean) => void } | null>(null);

  async function handleExport(path: string) {
    const ext = path.endsWith('.md') ? 'md' : 'txt';
    try {
      const dest = await invoke<string | null>('show_save_dialog');
      if (!dest) return;

      let finalDest = dest;
      if (ext === 'txt') {
        const convertToMd = await new Promise<boolean>((resolve) => {
          exportFormatDialog = { resolve };
        });
        if (convertToMd) {
          const dir = dest.substring(0, Math.max(dest.lastIndexOf('\\'), dest.lastIndexOf('/')));
          const name = dest.replace(/^.*[\\/]/, '').replace(/\.[^.]+$/, '');
          const sep = dest.includes('\\') ? '\\' : '/';
          finalDest = `${dir}${sep}${name}.md`;
        }
      }

      await invoke('copy_file', { src: path, dest: finalDest });
    } catch (e) {
      console.error('Failed to export file:', e);
    }
  }

  function handleExportFormatChoice(convert: boolean) {
    exportFormatDialog?.resolve(convert);
    exportFormatDialog = null;
  }

  async function handleEditorDrop(e: DragEvent) {
    e.preventDefault();
    editorDragOver = false;
    const files = e.dataTransfer?.files;
    if (!files) return;
    for (const file of Array.from(files)) {
      const path = (file as any).path;
      if (!path) continue;
      if (!path.endsWith('.txt') && !path.endsWith('.md')) continue;
      try {
        const content = await invoke<string>('read_local_file', { path });
        const name = path.replace(/^.*[\\/]/, '').replace(/\.[^.]+$/, '');
        const ext = path.endsWith('.md') ? 'md' : 'txt';
        const lines = content.split('\n');
        const firstLine = lines.find(l => l.trim()) || '';
        const wordCount = content.split(/\s+/).filter(w => w).length;
        const externalNote: NoteInfo = {
          path,
          name,
          content,
          modified_at: Math.floor(Date.now() / 1000),
          word_count: wordCount,
          first_line: firstLine,
          isExternal: true,
        };
        externalNotes = [...externalNotes, externalNote];
        selectedNote = path;
        editorState = null;
        isFirstContentUpdate = true;
      } catch (e) {
        console.error('Failed to open dropped file:', e);
      }
    }
  }
</script>

<div class="app-window">
  <TitleBar
    {selectedNote}
    {isSidebarCollapsed}
    {isSaved}
    onToggleSidebar={handleToggleSidebar}
    onUndo={handleUndo}
    onSave={handleForceSave}
    onDelete={handleDeleteCurrent}
    onOpenSettings={handleOpenSettings}
  />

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
        workspacePath={workspacePath ?? undefined}
        isCollapsed={isSidebarCollapsed}
        {showExtension}
        onNoteSelect={handleNoteSelect}
        onNewNote={handleNewNote}
        onOpenFile={handleOpenExternalFile}
        onImportExternal={handleImportExternal}
        onDismissExternal={handleDismissExternal}
        onRename={handleRename}
        onDelete={handleDelete}
        onExport={handleExport}
      />
      <div class="editor-panel" class:drop-target={editorDragOver}>
        <main class="editor-area"
          ondragover={(e) => { e.preventDefault(); editorDragOver = true; }}
          ondragleave={() => editorDragOver = false}
          ondrop={handleEditorDrop}
        >
          <div class="editor-info-bar">
            <EditorInfoBar
              {selectedNote}
              fileName={currentFileName}
              wordCount={currentWordCount}
              {isSaved}
              {lastSaveTime}
              {viewMode}
              fileType={getFileType()}
              onRename={handleRename}
              onViewModeChange={handleViewModeChange}
            />
          </div>
          {#if selectedNote}
            <div class="editor-body" class:split-mode={viewMode === 'split'}>
              {#key selectedNote}
                <div class="editor-wrapper" class:split-pane={viewMode === 'split'} class:pane-editor={viewMode === 'split'} class:hidden={viewMode !== 'edit' && viewMode !== 'split'}>
                  <Editor
                    path={selectedNote}
                    mode={viewMode}
                    fileType={getFileType()}
                    {spellcheckEnabled}
                    {editorFont}
                    content={latestContent}
                    onStateChange={(info) => editorState = info}
                    onContentChange={handleContentChange}
                    onRegisterForceSave={handleRegisterForceSave}
                    onSaved={handleSaved}
                    onRegisterUndo={handleRegisterUndo}
                  />
                </div>
                {#if viewMode === 'wysiwyg'}
                  <div class="editor-wrapper">
                    <WysiwygEditor
                      path={selectedNote}
                      mode={viewMode}
                      fileType={getFileType()}
                      {spellcheckEnabled}
                      {editorFont}
                      content={latestContent}
                      onStateChange={(info) => editorState = info}
                      onContentChange={handleContentChange}
                      onRegisterForceSave={handleRegisterForceSave}
                      onSaved={handleSaved}
                      onRegisterUndo={handleRegisterUndo}
                    />
                  </div>
                {/if}
              {/key}
              {#if viewMode === 'preview' || viewMode === 'split'}
                {#if viewMode === 'split'}
                  <div class="split-pane pane-preview">
                    <MarkdownRenderer content={editorContent} fileType={getFileType()} />
                  </div>
                {:else}
                  <MarkdownRenderer content={editorContent} fileType={getFileType()} />
                {/if}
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
</div>

{#if unsavedDialog}
  <div class="dialog-overlay" onclick={() => handleUnsavedChoice('cancel')}>
    <div class="dialog" onclick={(e) => e.stopPropagation()}>
      <p class="dialog-title">未保存的更改</p>
      <p class="dialog-message">当前笔记尚未保存，是否保存后再切换？</p>
      <div class="dialog-actions">
        <button class="dialog-btn" onclick={() => handleUnsavedChoice('cancel')}>取消</button>
        <button class="dialog-btn" onclick={() => handleUnsavedChoice('discard')}>不保存</button>
        <button class="dialog-btn primary" onclick={() => handleUnsavedChoice('save')}>保存</button>
      </div>
    </div>
  </div>
{/if}

{#if deleteConfirmDialog}
  <div class="dialog-overlay" onclick={() => handleDeleteChoice(false)}>
    <div class="dialog" onclick={(e) => e.stopPropagation()}>
      <p class="dialog-title">删除笔记</p>
      <p class="dialog-message">确定删除「{deleteConfirmDialog.name}」吗？</p>
      <div class="dialog-actions">
        <button class="dialog-btn" onclick={() => handleDeleteChoice(false)}>取消</button>
        <button class="dialog-btn primary" onclick={() => handleDeleteChoice(true)}>删除</button>
      </div>
    </div>
  </div>
{/if}

{#if exportFormatDialog}
  <div class="dialog-overlay">
    <div class="dialog" onclick={(e) => e.stopPropagation()}>
      <p class="dialog-title">导出选项</p>
      <p class="dialog-message">是否将文件转换为 Markdown 格式？</p>
      <div class="dialog-actions">
        <button class="dialog-btn" onclick={() => handleExportFormatChoice(false)}>保留 TXT</button>
        <button class="dialog-btn primary" onclick={() => handleExportFormatChoice(true)}>转换为 MD</button>
      </div>
    </div>
  </div>
{/if}

{#if conflictDialog}
  <div class="dialog-overlay" onclick={() => handleConflictChoice('keep')}>
    <div class="dialog" onclick={(e) => e.stopPropagation()}>
      <p class="dialog-title">文件已被外部修改</p>
      <p class="dialog-message">"{conflictDialog.path.replace(/^.*[\\/]/, '')}" 已被其他程序修改。</p>
      <div class="dialog-actions">
        <button class="dialog-btn primary" onclick={() => handleConflictChoice('reload')}>重新加载</button>
        <button class="dialog-btn" onclick={() => handleConflictChoice('keep')}>保留我的版本</button>
      </div>
    </div>
  </div>
{/if}

<SettingsPanel open={isSettingsOpen} onClose={() => isSettingsOpen = false} {theme} onThemeChange={applyTheme} workspacePath={workspacePath ?? ''} onChangeWorkspace={handleChangeWorkspace} {autoSaveEnabled} {autoSaveInterval} onAutoSaveToggle={handleAutoSaveToggle} onAutoSaveIntervalChange={handleAutoSaveIntervalChange} {showExtension} onShowExtensionToggle={handleShowExtensionToggle} {spellcheckEnabled} onSpellcheckToggle={handleSpellcheckToggle} {editorFontSize} onFontSizeChange={handleFontSizeChange} {editorFont} onFontChange={handleFontChange} {importedFonts} onImportFont={handleImportFont} onDeleteFont={handleDeleteImportedFont} />

<svelte:window onkeydown={handleKeydown} />

<style>
  .app-window {
    display: flex;
    flex-direction: column;
    height: 100vh;
    background: var(--bg-secondary);
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
  }
  .app-layout {
    display: flex;
    flex: 1;
    min-height: 0;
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
  .editor-info-bar {
    flex-shrink: 0;
  }
  .editor-body {
    flex: 1;
    overflow: hidden;
  }
  .editor-wrapper {
    height: 100%;
  }
  :global(.cm-content) {
    padding: var(--editor-padding);
  }
  :global(.cm-gutters) {
    background-color: var(--line-number-bg);
  }
  :global(.cm-lineNumbers) {
    color: var(--line-number-color);
    font-size: var(--line-number-font-size);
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
    border-right: 1px solid var(--border-color);
  }
  .editor-panel.drop-target {
    outline: 2px dashed var(--border-focus);
    outline-offset: -2px;
  }
  .placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    flex: 1;
    color: var(--text-muted);
    font-size: 14px;
  }
  .hidden {
    display: none !important;
  }
  .dialog-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
  }
  .dialog {
    background: var(--bg-primary);
    border: 1px solid var(--border-color);
    border-radius: 8px;
    padding: 24px;
    min-width: 360px;
    max-width: 440px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  }
  .dialog-title {
    font-size: 16px;
    font-weight: 600;
    color: var(--text-primary);
    margin: 0 0 8px;
  }
  .dialog-message {
    font-size: 14px;
    color: var(--text-secondary);
    margin: 0 0 20px;
    line-height: 1.5;
  }
  .dialog-actions {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
  }
  .dialog-btn {
    padding: 8px 16px;
    border: 1px solid var(--border-light);
    border-radius: 6px;
    font-size: 13px;
    font-family: inherit;
    cursor: pointer;
    background: var(--bg-editor);
    color: var(--text-primary);
    transition: background-color 0.1s;
  }
  .dialog-btn:hover {
    background: var(--hover-bg);
  }
  .dialog-btn.primary {
    background: var(--btn-primary-bg);
    color: var(--btn-primary-text);
    border: none;
  }
  .dialog-btn.primary:hover {
    background: var(--bg-btn-hover);
  }
  .loading-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex: 1;
  }
  .logo {
    font-size: 48px;
    font-weight: 300;
    color: var(--text-primary);
    margin-bottom: 8px;
  }
  .loading-text {
    font-size: 14px;
    color: var(--text-muted);
  }
</style>
