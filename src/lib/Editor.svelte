<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { invoke } from '@tauri-apps/api/core';
  import { EditorView, basicSetup } from 'codemirror';
  import { EditorState, Compartment } from '@codemirror/state';
  import { markdown } from '@codemirror/lang-markdown';
  import { undo } from '@codemirror/commands';
  import type { EditorStateInfo } from './types';
  import type { ViewMode } from './types';

  let { path, mode = 'edit', fileType = 'txt', spellcheckEnabled = true, onStateChange, onContentChange, onRegisterForceSave, onSaved, onRegisterUndo }: {
    path: string;
    mode?: ViewMode;
    fileType?: 'md' | 'txt';
    spellcheckEnabled?: boolean;
    onStateChange?: (info: EditorStateInfo) => void;
    onContentChange?: (content: string) => void;
    onRegisterForceSave?: (fn: () => void) => void;
    onSaved?: () => void;
    onRegisterUndo?: (fn: () => void) => void;
  } = $props();

  let editorView: EditorView;
  let editorElement: HTMLDivElement;
  let saveTimer: ReturnType<typeof setTimeout> | null = null;
  let spellcheckCompartment = new Compartment();

  function updateInfo(view: EditorView) {
    const pos = view.state.selection.main.head;
    const line = view.state.doc.lineAt(pos);
    const content = view.state.doc.toString();
    const bytes = new TextEncoder().encode(content).length;

    onStateChange?.({
      line: line.number,
      col: pos - line.from + 1,
      mode: '编辑',
      encoding: 'UTF-8',
      fileSize: bytes,
    });
  }

  function scheduleSave(view: EditorView) {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveContent(view);
    }, 1500);
  }

  async function saveContent(view: EditorView) {
    const content = view.state.doc.toString();
    try {
      await invoke('write_local_file', { path, content });
      onSaved?.();
    } catch (e) {
      console.error('Auto-save failed:', e);
    }
  }

  async function forceSave() {
    if (!editorView) return;
    const content = editorView.state.doc.toString();
    try {
      await invoke('write_local_file', { path, content });
      onSaved?.();
    } catch (e) {
      console.error('Force save failed:', e);
    }
  }

  function handleUndo() {
    if (editorView) {
      undo(editorView);
    }
  }

  onMount(async () => {
    let content = '';
    try {
      content = await invoke<string>('read_local_file', { path });
    } catch (e) {
      console.error('Failed to load file:', e);
    }

    const languageExt = fileType === 'md' ? markdown() : [];

    const state = EditorState.create({
      doc: content,
      extensions: [
        basicSetup,
        languageExt,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            const content = update.view.state.doc.toString();
            onContentChange?.(content);
            scheduleSave(update.view);
          }
          updateInfo(update.view);
        }),
        EditorView.theme({
          '&': { height: '100%' },
          '.cm-scroller': { overflow: 'auto' },
        }),
        spellcheckCompartment.of(EditorView.contentAttributes.of({
          spellcheck: spellcheckEnabled ? 'true' : 'false',
        })),
      ],
    });

    editorView = new EditorView({
      state,
      parent: editorElement,
    });

    onContentChange?.(content);
    updateInfo(editorView);
    onRegisterForceSave?.(forceSave);
    onRegisterUndo?.(handleUndo);
  });

  $effect(() => {
    if (editorView) {
      editorView.dispatch({
        effects: spellcheckCompartment.reconfigure(
          EditorView.contentAttributes.of({
            spellcheck: spellcheckEnabled ? 'true' : 'false',
          })
        ),
      });
    }
  });

  onDestroy(() => {
    if (saveTimer) clearTimeout(saveTimer);
    editorView?.destroy();
  });
</script>

<div bind:this={editorElement} class="editor-container"></div>

<style>
  .editor-container {
    height: 100%;
    overflow: hidden;
  }
  .editor-container :global(.cm-editor) {
    font-size: var(--editor-font-size);
  }
</style>
