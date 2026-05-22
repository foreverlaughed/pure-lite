import { EditorView } from '@codemirror/view';

export interface VirtualScrollOptions {
  viewportMargin?: number;
}

export class VirtualScrollManager {
  private observer: IntersectionObserver | null = null;
  public isVisible = true;
  public needsRebuild = false;
  private rafId: number | null = null;
  private margin: number;
  private pendingRebuildFn: (() => void) | null = null;
  private view: EditorView | null = null;

  constructor(options: VirtualScrollOptions = {}) {
    this.margin = options.viewportMargin ?? 300;
  }

  init(view: EditorView): void {
    if (this.view) return;
    this.view = view;
    if (typeof IntersectionObserver === 'undefined') {
      this.isVisible = true;
      return;
    }
    this.observer = new IntersectionObserver(
      (entries) => {
        let changed = false;
        for (const entry of entries) {
          if (entry.isIntersecting !== this.isVisible) {
            changed = true;
          }
          this.isVisible = entry.isIntersecting;
        }
        if (changed && this.isVisible && this.needsRebuild) {
          this.needsRebuild = false;
          this.view?.requestMeasure();
        }
      },
      { threshold: 0 }
    );
    this.observer.observe(view.dom);
  }

  shouldSkip(): boolean {
    if (!this.isVisible) {
      this.needsRebuild = true;
      return true;
    }
    return false;
  }

  scheduleRebuild(rebuildFn: () => void): void {
    if (this.shouldSkip()) return;
    this.pendingRebuildFn = rebuildFn;
    if (this.rafId !== null) return;
    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;
      this.needsRebuild = false;
      const fn = this.pendingRebuildFn;
      this.pendingRebuildFn = null;
      fn?.();
    });
  }

  getExtendedRanges(docLength: number): Array<{ from: number; to: number }> {
    if (!this.view) return [{ from: 0, to: docLength }];
    const ranges = this.view.visibleRanges;
    if (ranges.length === 0) return [{ from: 0, to: docLength }];
    return ranges.map((r) => ({
      from: Math.max(0, r.from - this.margin),
      to: Math.min(docLength, r.to + this.margin),
    }));
  }

  destroy(): void {
    this.observer?.disconnect();
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
    }
  }
}
