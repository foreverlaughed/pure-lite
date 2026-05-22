import { syntaxTree } from '@codemirror/language';
import { Decoration, ViewPlugin, EditorView, ViewUpdate, WidgetType } from '@codemirror/view';
import type { DecorationSet } from '@codemirror/view';
import { RangeSetBuilder } from '@codemirror/state';
import { VirtualScrollManager } from './VirtualScrollManager';

const wysiwygPluginCache = new WeakMap<VirtualScrollManager, any>();

class HRWidget extends WidgetType {
  toDOM() {
    const hr = document.createElement('hr');
    hr.className = 'cm-wysiwyg-hr';
    return hr;
  }
}

export const hiddenMarker = Decoration.replace({});
const hrDecoration = Decoration.replace({ widget: new HRWidget() });

const headingStyle = (level: number) => Decoration.mark({ class: `cm-wysiwyg-heading cm-wysiwyg-heading-${level}` });
const boldStyle = Decoration.mark({ class: 'cm-wysiwyg-bold' });
const italicStyle = Decoration.mark({ class: 'cm-wysiwyg-italic' });
const strikethroughStyle = Decoration.mark({ class: 'cm-wysiwyg-strikethrough' });
const inlineCodeStyle = Decoration.mark({ class: 'cm-wysiwyg-inline-code' });
const codeBlockStyle = Decoration.mark({ class: 'cm-wysiwyg-code-block' });
const blockquoteStyle = Decoration.mark({ class: 'cm-wysiwyg-blockquote' });
const listItemStyle = Decoration.mark({ class: 'cm-wysiwyg-list-item' });

function getHeadingLevel(name: string): number | null {
  const m = name.match(/ATXHeading(\d)/);
  return m ? parseInt(m[1]) : null;
}

function buildWysiwygDecorations(view: EditorView, manager?: VirtualScrollManager): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>();
  const ranges = manager?.getExtendedRanges(view.state.doc.length) ?? view.visibleRanges;

  for (const { from, to } of ranges) {
    syntaxTree(view.state).iterate({
      from, to,
      enter: (node) => {
        const type = node.type.name;
        const nodeFrom = node.from;
        const nodeTo = node.to;

        if (nodeFrom === nodeTo) return;

        const headingLevel = getHeadingLevel(type);
        if (headingLevel !== null) {
          const line = view.state.doc.lineAt(nodeFrom);
          const match = line.text.match(/^(#{1,6})\s*/);
          if (match) {
            const markerEnd = line.from + match[0].length;
            builder.add(line.from, markerEnd, hiddenMarker);
            if (markerEnd < nodeTo) {
              builder.add(markerEnd, nodeTo, headingStyle(headingLevel));
            }
          }
          return;
        }

        if (type === 'StrongEmphasis') {
          const textLen = nodeTo - nodeFrom;
          if (textLen < 4) return;
          const firstTwo = view.state.sliceDoc(nodeFrom, nodeFrom + 2);
          const lastTwo = view.state.sliceDoc(nodeTo - 2, nodeTo);
          if ((firstTwo === '**' || firstTwo === '__') && firstTwo === lastTwo) {
            builder.add(nodeFrom, nodeFrom + 2, hiddenMarker);
            builder.add(nodeFrom + 2, nodeTo - 2, boldStyle);
            builder.add(nodeTo - 2, nodeTo, hiddenMarker);
          }
          return;
        }

        if (type === 'Emphasis') {
          const textLen = nodeTo - nodeFrom;
          if (textLen < 2) return;
          const first = view.state.sliceDoc(nodeFrom, nodeFrom + 1);
          const last = view.state.sliceDoc(nodeTo - 1, nodeTo);
          if ((first === '*' || first === '_') && first === last) {
            builder.add(nodeFrom, nodeFrom + 1, hiddenMarker);
            builder.add(nodeFrom + 1, nodeTo - 1, italicStyle);
            builder.add(nodeTo - 1, nodeTo, hiddenMarker);
          }
          return;
        }

        if (type === 'Strikethrough') {
          const textLen = nodeTo - nodeFrom;
          if (textLen < 4) return;
          const firstTwo = view.state.sliceDoc(nodeFrom, nodeFrom + 2);
          const lastTwo = view.state.sliceDoc(nodeTo - 2, nodeTo);
          if (firstTwo === '~~' && lastTwo === '~~') {
            builder.add(nodeFrom, nodeFrom + 2, hiddenMarker);
            builder.add(nodeFrom + 2, nodeTo - 2, strikethroughStyle);
            builder.add(nodeTo - 2, nodeTo, hiddenMarker);
          }
          return;
        }

        if (type === 'InlineCode') {
          const line = view.state.doc.lineAt(nodeFrom);
          const lineStart = line.from;
          const text = view.state.sliceDoc(nodeFrom, nodeTo);
          const backtickMatch = text.match(/^(`+)/);
          if (backtickMatch) {
            const mLen = backtickMatch[1].length;
            builder.add(nodeFrom, nodeFrom + mLen, hiddenMarker);
            builder.add(nodeFrom + mLen, nodeTo - mLen, inlineCodeStyle);
            builder.add(nodeTo - mLen, nodeTo, hiddenMarker);
          }
          return;
        }

        if (type === 'FencedCode') {
          const text = view.state.sliceDoc(nodeFrom, nodeTo);
          const lines = text.split('\n');
          if (lines.length >= 2) {
            const fenceLen = lines[0].match(/^(~{3,}|`{3,})/)?.[1]?.length ?? 0;
            if (fenceLen > 0) {
              const openingFenceEnd = nodeFrom + lines[0].length;
              const lastLineStart = nodeTo - lines[lines.length - 1].length;
              builder.add(nodeFrom, openingFenceEnd, hiddenMarker);
              builder.add(openingFenceEnd, lastLineStart, codeBlockStyle);
              if (lastLineStart < nodeTo) {
                builder.add(lastLineStart, nodeTo, hiddenMarker);
              }
            }
          }
          return;
        }

        if (type === 'Blockquote') {
          const line = view.state.doc.lineAt(nodeFrom);
          const match = line.text.match(/^>\s*/);
          if (match) {
            builder.add(line.from, line.from + match[0].length, hiddenMarker);
            builder.add(line.from + match[0].length, nodeTo, blockquoteStyle);
          }
          return;
        }

        if (type === 'ListItem' || type === 'TaskListItem') {
          const line = view.state.doc.lineAt(nodeFrom);
          let markerMatch = line.text.match(/^(\s*(?:[-*+]|\d+[.)])\s+)/);
          if (type === 'TaskListItem') {
            const taskMatch = line.text.match(/^(\s*(?:[-*+]|\d+[.)])\s*\[[ x]\]\s+)/);
            if (taskMatch) markerMatch = taskMatch;
          }
          if (markerMatch) {
            const markerEnd = line.from + markerMatch[1].length;
            builder.add(line.from, markerEnd, hiddenMarker);
            if (markerEnd < nodeTo) {
              builder.add(markerEnd, nodeTo, listItemStyle);
            }
          }
          return;
        }

        if (type === 'HorizontalRule') {
          builder.add(nodeFrom, nodeTo, hrDecoration);
          return;
        }
      }
    });
  }

  return builder.finish();
}

class WysiwygPluginView {
  private _decorations: DecorationSet;
  private manager?: VirtualScrollManager;
  private view: EditorView;

  constructor(view: EditorView, manager?: VirtualScrollManager) {
    this.view = view;
    this.manager = manager;
    this.manager?.init(view);
    this._decorations = buildWysiwygDecorations(view, this.manager);
  }

  get decorations(): DecorationSet {
    const mgr = this.manager;
    if (mgr?.needsRebuild && mgr.isVisible) {
      mgr.needsRebuild = false;
      this._decorations = buildWysiwygDecorations(this.view, mgr);
    }
    return this._decorations;
  }

  update(update: ViewUpdate) {
    this.view = update.view;
    const mgr = this.manager;
    if (update.docChanged) {
      if (mgr?.shouldSkip()) return;
      this._decorations = buildWysiwygDecorations(update.view, mgr);
    } else if (update.viewportChanged) {
      mgr?.scheduleRebuild(() => {
        this._decorations = buildWysiwygDecorations(update.view, mgr);
        update.view.requestMeasure();
      });
    }
  }
}

export const wysiwygPlugin = ViewPlugin.fromClass(
  class extends WysiwygPluginView {
    constructor(view: EditorView) {
      super(view);
    }
  },
  { decorations: (v) => (v as WysiwygPluginView).decorations }
);

export function createWysiwygPlugin(manager: VirtualScrollManager) {
  const cached = wysiwygPluginCache.get(manager);
  if (cached) return cached;
  const plugin = ViewPlugin.fromClass(
    class extends WysiwygPluginView {
      constructor(view: EditorView) {
        super(view, manager);
      }
    },
    { decorations: (v) => (v as WysiwygPluginView).decorations }
  );
  wysiwygPluginCache.set(manager, plugin);
  return plugin;
}

export function wysiwygTheme() {
  return EditorView.theme({
    '&': { height: '100%', backgroundColor: 'var(--bg-editor)' },
    '.cm-scroller': { overflow: 'auto' },
    '.cm-content': {
      caretColor: 'var(--text-primary)',
      fontFamily: 'var(--wysiwyg-font, inherit)',
      fontSize: 'var(--editor-font-size, 15px)',
      lineHeight: '1.7',
      padding: '20px 24px',
    },

    '.cm-wysiwyg-heading': {
      fontWeight: '700',
      lineHeight: '1.3',
      color: 'var(--text-primary)',
    },
    '.cm-wysiwyg-heading-1': { fontSize: '1.8em', marginTop: '0.5em', marginBottom: '0.3em' },
    '.cm-wysiwyg-heading-2': { fontSize: '1.5em', marginTop: '0.4em', marginBottom: '0.2em' },
    '.cm-wysiwyg-heading-3': { fontSize: '1.25em', marginTop: '0.3em' },
    '.cm-wysiwyg-heading-4': { fontSize: '1.1em' },
    '.cm-wysiwyg-heading-5': { fontSize: '1em' },
    '.cm-wysiwyg-heading-6': { fontSize: '0.9em', color: 'var(--text-muted)' },

    '.cm-wysiwyg-bold': { fontWeight: '700' },
    '.cm-wysiwyg-italic': { fontStyle: 'italic' },
    '.cm-wysiwyg-strikethrough': { textDecoration: 'line-through', color: 'var(--text-muted)' },

    '.cm-wysiwyg-inline-code': {
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: '0.875em',
      backgroundColor: 'var(--code-bg, rgba(0,0,0,0.06))',
      padding: '2px 6px',
      borderRadius: '4px',
      color: 'var(--code-color, #e06c75)',
    },

    '.cm-wysiwyg-code-block': {
      display: 'block',
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: '0.85em',
      lineHeight: '1.5',
      backgroundColor: 'var(--code-bg, rgba(0,0,0,0.06))',
      padding: '16px',
      borderRadius: '8px',
      margin: '8px 0',
      whiteSpace: 'pre',
    },

    '.cm-wysiwyg-blockquote': {
      display: 'block',
      borderLeft: '4px solid var(--border-light, #ddd)',
      paddingLeft: '16px',
      margin: '8px 0',
      color: 'var(--text-muted)',
      fontStyle: 'italic',
    },

    '.cm-wysiwyg-list-item': {
      display: 'block',
      paddingLeft: '8px',
    },

    '.cm-wysiwyg-hr': {
      border: 'none',
      borderTop: '1px solid var(--border-light, #ddd)',
      margin: '24px 0',
    },
  });
}
