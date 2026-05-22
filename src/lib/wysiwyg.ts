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

class TaskCheckboxWidget extends WidgetType {
  constructor(readonly checked: boolean) {
    super();
  }

  toDOM() {
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = this.checked;
    checkbox.className = 'cm-wysiwyg-checkbox';
    return checkbox;
  }

  eq(other: TaskCheckboxWidget) {
    return this.checked === other.checked;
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
const linkStyle = Decoration.mark({ class: 'cm-wysiwyg-link' });
const imageStyle = Decoration.mark({ class: 'cm-wysiwyg-image' });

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
            if (markerEnd < nodeTo) {
              builder.add(line.from, markerEnd, hiddenMarker);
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
            const markerEnd = line.from + match[0].length;
            if (markerEnd < nodeTo) {
              builder.add(line.from, markerEnd, hiddenMarker);
              builder.add(markerEnd, nodeTo, blockquoteStyle);
            }
          }
          return;
        }

        if (type === 'ListItem') {
          const line = view.state.doc.lineAt(nodeFrom);
          const taskMatch = line.text.match(/^(\s*(?:[-*+]|\d+[.)])\s*)\[[ x]\](\s*)/);
          if (taskMatch) {
            const markerContent = taskMatch[1];
            const checkboxStart = line.from + markerContent.length;
            const checkboxEnd = checkboxStart + 3;
            const isChecked = line.text.charAt(checkboxStart + 1) === 'x';
            const fullMarkerEnd = checkboxEnd + taskMatch[2].length;
            builder.add(line.from, line.from, Decoration.widget({
              widget: new TaskCheckboxWidget(isChecked),
              side: -1,
            }));
            builder.add(line.from, fullMarkerEnd, hiddenMarker);
            if (fullMarkerEnd < nodeTo) {
              builder.add(fullMarkerEnd, nodeTo, listItemStyle);
            }
          } else {
            let markerMatch = line.text.match(/^(\s*(?:[-*+]|\d+[.)])\s+)/);
            if (markerMatch) {
              const markerEnd = line.from + markerMatch[1].length;
              builder.add(line.from, markerEnd, hiddenMarker);
              if (markerEnd < nodeTo) {
                builder.add(markerEnd, nodeTo, listItemStyle);
              }
            }
          }
          return false;
        }

        if (type === 'HorizontalRule') {
          builder.add(nodeFrom, nodeTo, hrDecoration);
          return;
        }

        if (type === 'Link' || type === 'Image') {
          builder.add(nodeFrom, nodeTo, type === 'Link' ? linkStyle : imageStyle);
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
      padding: '32px 40px',
    },

    '.cm-wysiwyg-heading': {
      fontWeight: '700',
      lineHeight: '1.3',
      color: 'var(--text-heading)',
    },
    '.cm-wysiwyg-heading-1': { fontSize: '28px', marginTop: '0', marginBottom: '16px', paddingBottom: '8px', borderBottom: '1px solid var(--border-color)' },
    '.cm-wysiwyg-heading-2': { fontSize: '22px', marginTop: '28px', marginBottom: '12px' },
    '.cm-wysiwyg-heading-3': { fontSize: '18px', marginTop: '24px', marginBottom: '8px' },
    '.cm-wysiwyg-heading-4': { fontSize: '16px', fontWeight: '700', marginTop: '20px', marginBottom: '6px' },
    '.cm-wysiwyg-heading-5': { fontSize: '15px', fontWeight: '700', marginTop: '16px', marginBottom: '4px' },
    '.cm-wysiwyg-heading-6': { fontSize: '14px', fontWeight: '700', color: 'var(--text-muted)', marginTop: '12px', marginBottom: '4px' },

    '.cm-wysiwyg-bold': { fontWeight: '700', color: 'var(--text-heading)' },
    '.cm-wysiwyg-italic': { fontStyle: 'italic' },
    '.cm-wysiwyg-strikethrough': { textDecoration: 'line-through', color: 'var(--text-muted)' },

    '.cm-wysiwyg-inline-code': {
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: '0.875em',
      backgroundColor: 'var(--code-bg, rgba(0,0,0,0.06))',
      padding: '2px 6px',
      borderRadius: '4px',
      color: 'var(--text-code-error)',
    },

    '.cm-wysiwyg-code-block': {
      display: 'block',
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: '0.85em',
      lineHeight: '1.5',
      backgroundColor: 'var(--code-bg, rgba(0,0,0,0.06))',
      padding: '16px',
      borderRadius: '6px',
      margin: '0 0 16px',
      whiteSpace: 'pre',
    },

    '.cm-wysiwyg-blockquote': {
      display: 'block',
      borderLeft: '2px solid var(--border-code)',
      padding: '4px 16px',
      margin: '0 0 12px',
      color: 'var(--text-secondary)',
      fontStyle: 'italic',
    },

    '.cm-wysiwyg-list-item': {
      display: 'block',
      paddingLeft: '24px',
      marginBottom: '4px',
    },

    '.cm-wysiwyg-hr': {
      border: 'none',
      borderTop: '1px solid var(--border-color)',
      margin: '24px 0',
    },

    '.cm-wysiwyg-link': {
      color: 'var(--text-link)',
      textDecoration: 'underline',
      textUnderlineOffset: '2px',
    },

    '.cm-wysiwyg-image': {
      backgroundColor: 'var(--bg-code)',
      borderRadius: '6px',
      padding: '2px 6px',
    },
  });
}

export const taskCheckboxPlugin = ViewPlugin.fromClass(
  class {
    view: EditorView;

    constructor(view: EditorView) {
      this.view = view;
      view.dom.addEventListener('click', this.handleClick.bind(this));
    }

    handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLInputElement;
      if (target.tagName !== 'INPUT' || target.type !== 'checkbox') return;
      if (!target.classList.contains('cm-wysiwyg-checkbox')) return;

      const pos = this.view.posAtCoords({ x: e.clientX, y: e.clientY }, false);
      if (pos == null) return;

      const line = this.view.state.doc.lineAt(pos);
      const lineText = line.text;
      const checkboxMatch = lineText.match(/(\[[ x]\])/);
      if (checkboxMatch) {
        const checkboxIndex = checkboxMatch.index!;
        const newChar = checkboxMatch[1] === '[x]' ? ' ' : 'x';
        const from = line.from + checkboxIndex + 1;
        const to = from + 1;
        this.view.dispatch({
          changes: { from, to, insert: newChar },
        });
      }
    };

    destroy() {
    }
  }
);
