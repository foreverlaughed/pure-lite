<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { invoke } from '@tauri-apps/api/core';
  import { EditorView, basicSetup } from 'codemirror';
  import { EditorState, Compartment } from '@codemirror/state';
  import { markdown } from '@codemirror/lang-markdown';
  import { linter, lintGutter } from '@codemirror/lint';
  import { markdownLinter } from './markdown-lint';
  import { undo } from '@codemirror/commands';
  import type { EditorStateInfo } from './types';
  import type { ViewMode } from './types';
  import { createWysiwygPlugin, wysiwygTheme, taskCheckboxPlugin } from './wysiwyg';
  import { VirtualScrollManager } from './VirtualScrollManager';
  import { wysiwygKeymap } from './wysiwyg-keybindings';
  import { cursorSync } from './CursorSync';
  import { PRESET_FONTS } from './fonts';

  let {
    path,
    mode = 'wysiwyg',
    fileType = 'md',
    spellcheckEnabled = true,
    editorFont = 'JetBrains Mono',
    content: initialContent,
    onStateChange,
    onContentChange,
    onRegisterForceSave,
    onSaved,
    onRegisterUndo,
  }: {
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

  let editorView: EditorView;
  let editorElement: HTMLDivElement;
  let spellcheckCompartment = new Compartment();
  let fontCompartment = new Compartment();
  let scrollManager: VirtualScrollManager;

  function getFontFamily(fontName: string): string {
    const found = PRESET_FONTS.find(f => f.name === fontName);
    return found?.family ?? "'JetBrains Mono', monospace";
  }

  function updateInfo(view: EditorView) {
    const pos = view.state.selection.main.head;
    const line = view.state.doc.lineAt(pos);
    const content = view.state.doc.toString();
    const bytes = new TextEncoder().encode(content).length;

    onStateChange?.({
      line: line.number,
      col: pos - line.from + 1,
      mode: '写作',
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

    scrollManager = new VirtualScrollManager({ viewportMargin: 300 });

    const state = EditorState.create({
      doc: content,
      extensions: [
        basicSetup,
        markdown(),
        linter(markdownLinter()),
        lintGutter(),
        createWysiwygPlugin(scrollManager),
        wysiwygKeymap,
        cursorSync(),
        taskCheckboxPlugin,
        wysiwygTheme(),
        fontCompartment.of(EditorView.theme({
          '&': { fontFamily: getFontFamily(editorFont) },
        })),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            const content = update.view.state.doc.toString();
            onContentChange?.(content);
          }
          updateInfo(update.view);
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

    scrollManager.init(editorView);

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

  $effect(() => {
    if (editorView) {
      editorView.dispatch({
        effects: fontCompartment.reconfigure(
          EditorView.theme({
            '&': { fontFamily: getFontFamily(editorFont) },
          })
        ),
      });
    }
  });

  onDestroy(() => {
    scrollManager?.destroy();
    editorView?.destroy();
  });
</script>

<div bind:this={editorElement} class="wysiwyg-container"></div>

<style>
  .wysiwyg-container {
    height: 100%;
    background: var(--bg-primary);
  }
  .wysiwyg-container :global(.cm-editor) {
    font-size: var(--editor-font-size);
    height: 100%;
  }
  .wysiwyg-container :global(.cm-editor.cm-focused) {
    outline: none;
  }
  .wysiwyg-container :global(.cm-gutters) {
    display: none;
  }
  .wysiwyg-container :global(.cm-activeLineGutter) {
    display: none;
  }
  .wysiwyg-container :global(.cm-foldGutter) {
    display: none;
  }
  .wysiwyg-container :global(.cm-selectionLayer) {
    z-index: 0;
  }
  .wysiwyg-container :global(.cm-cursorLayer) {
    z-index: 1;
  }
  .wysiwyg-container :global(.cm-content) {
    padding: 32px 40px;
  }
  .wysiwyg-container :global(.cm-wysiwyg-checkbox) {
    margin-right: 6px;
    pointer-events: auto;
    cursor: pointer;
    vertical-align: middle;
  }
</style>
