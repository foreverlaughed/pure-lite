<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { invoke } from '@tauri-apps/api/core';
  import { EditorView, basicSetup } from 'codemirror';
  import { EditorState, Compartment } from '@codemirror/state';
  import { markdown } from '@codemirror/lang-markdown';
  import { undo } from '@codemirror/commands';
  import type { EditorStateInfo } from './types';
  import type { ViewMode } from './types';
  import { PRESET_FONTS } from './fonts';

  let { path, mode = 'edit', fileType = 'txt', spellcheckEnabled = true, editorFont = 'JetBrains Mono', content: initialContent, onStateChange, onContentChange, onRegisterForceSave, onSaved, onRegisterUndo }: {
    path: string;
    mode?: ViewMode;
    fileType?: 'md' | 'txt';
    spellcheckEnabled?: boolean;
    editorFont?: string;
    content?: string;
    onStateChange?: (info: EditorStateInfo) => void;
    onContentChange?: (content: string) => void;
    onRegisterForceSave?: (fn: () => void) => void;
    onSaved?: () => void;
    onRegisterUndo?: (fn: () => void) => void;
  } = $props();

  let editorView: EditorView | undefined = $state();
  let editorElement: HTMLDivElement;
  let spellcheckCompartment = new Compartment();
  let fontCompartment = new Compartment();

  function getFontFamily(fontName: string): string {
    const found = PRESET_FONTS.find(f => f.name === fontName)
    return found?.family ?? "'JetBrains Mono', monospace"
  }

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
    let content = initialContent ?? '';
    if (!initialContent) {
      try {
        content = await invoke<string>('read_local_file', { path });
      } catch (e) {
        console.error('Failed to load file:', e);
      }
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
          }
          updateInfo(update.view);
        }),
        EditorView.theme({
          '&': { height: '100%' },
          '.cm-scroller': { overflow: 'auto' },
        }),
        fontCompartment.of(EditorView.theme({
          '&': { fontFamily: getFontFamily(editorFont) },
        })),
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
    const enabled = spellcheckEnabled;
    const view = editorView;
    if (view) {
      view.dispatch({
        effects: spellcheckCompartment.reconfigure(
          EditorView.contentAttributes.of({
            spellcheck: enabled ? 'true' : 'false',
          })
        ),
      });
    }
  });

  $effect(() => {
    const font = editorFont;
    const view = editorView;
    if (view) {
      view.dispatch({
        effects: fontCompartment.reconfigure(
          EditorView.theme({
            '&': { fontFamily: getFontFamily(font) },
          })
        ),
      });
    }
  });

  $effect(() => {
    const content = initialContent;
    const view = editorView;
    if (view && content !== undefined) {
      const currentDoc = view.state.doc.toString();
      if (content !== currentDoc) {
        view.dispatch({
          changes: {
            from: 0,
            to: currentDoc.length,
            insert: content,
          },
        });
      }
    }
  });

  onDestroy(() => {
    editorView?.destroy();
  });
</script>

<div bind:this={editorElement} class="editor-container"></div>

<style>
  .editor-container {
    height: 100%;
  }
  .editor-container :global(.cm-editor) {
    font-size: var(--editor-font-size);
  }
</style>
