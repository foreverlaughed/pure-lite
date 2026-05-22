import type { EditorView } from '@codemirror/view';
import type { Diagnostic } from '@codemirror/lint';

interface FenceState {
  inFence: boolean;
  startLine: number;
  char: string;
}

export function checkUnclosedFence(doc: { lines: number; line: (n: number) => { from: number; to: number; text: string } }): Diagnostic | null {
  let state: FenceState = { inFence: false, startLine: 0, char: '' };

  for (let i = 1; i <= doc.lines; i++) {
    const line = doc.line(i);
    const trimmed = line.text.trim();
    if (!state.inFence) {
      const m = trimmed.match(/^(`{3,}|~{3,})/);
      if (m) {
        state = { inFence: true, startLine: i, char: m[1][0] };
      }
    } else {
      const closeRe = new RegExp(`^${state.char}{3,}`);
      if (closeRe.test(trimmed)) {
        state.inFence = false;
      }
    }
  }

  if (state.inFence) {
    const line = doc.line(state.startLine);
    return {
      from: line.from,
      to: line.to,
      severity: 'warning' as const,
      message: '未闭合的围栏代码块',
      source: 'markdown-lint',
    };
  }
  return null;
}

export function checkInlineCode(doc: { lines: number; line: (n: number) => { from: number; text: string } }): Diagnostic[] {
  const result: Diagnostic[] = [];
  let inFence = false;
  let fenceChar = '';
  for (let i = 1; i <= doc.lines; i++) {
    const line = doc.line(i);
    const trimmed = line.text.trim();

    if (!inFence) {
      const m = trimmed.match(/^(`{3,}|~{3,})/);
      if (m) {
        inFence = true;
        fenceChar = m[1][0];
        continue;
      }
    } else {
      const closeRe = new RegExp(`^${fenceChar}{3,}`);
      if (closeRe.test(trimmed)) {
        inFence = false;
      }
      continue;
    }

    let pos = 0;
    const backtickStarts: number[] = [];
    while (pos < line.text.length) {
      const idx = line.text.indexOf('`', pos);
      if (idx === -1) break;
      const count = countConsecutive(line.text, idx);
      backtickStarts.push(idx);
      pos = idx + count;
    }

    let depth = 0;
    let openPos = -1;
    let openCount = 0;
    for (let j = 0; j < backtickStarts.length; j++) {
      const idx = backtickStarts[j];
      const count = countConsecutive(line.text, idx);
      if (depth === 0) {
        depth = count;
        openPos = idx;
        openCount = count;
      } else if (count === openCount) {
        depth = 0;
      } else if (count > openCount) {
        depth = 0;
      }
    }

    if (depth > 0) {
      result.push({
        from: line.from + openPos,
        to: line.from + openPos + openCount,
        severity: 'warning',
        message: '未闭合的行内代码',
        source: 'markdown-lint',
      });
    }
  }
  return result;
}

function countConsecutive(text: string, start: number): number {
  const ch = text[start];
  let count = 0;
  while (start + count < text.length && text[start + count] === ch) {
    count++;
  }
  return count;
}

export function checkHeadingSpace(doc: { line: (n: number) => { from: number; to: number; text: string }; lines: number }): Diagnostic[] {
  const result: Diagnostic[] = [];
  for (let i = 1; i <= doc.lines; i++) {
    const line = doc.line(i);
    const m = line.text.match(/^(#{1,6})/);
    if (m) {
      const hashes = m[1];
      const nextChar = line.text[hashes.length];
      if (nextChar !== undefined && nextChar !== ' ' && nextChar !== '\t') {
        result.push({
          from: line.from,
          to: line.from + hashes.length,
          severity: 'error',
          message: `标题标记 "${hashes}" 后缺少空格`,
          source: 'markdown-lint',
        });
      }
    }
  }
  return result;
}

export function checkLinkSyntax(doc: { line: (n: number) => { from: number; to: number; text: string }; lines: number }): Diagnostic[] {
  const result: Diagnostic[] = [];
  for (let i = 1; i <= doc.lines; i++) {
    const line = doc.line(i);
    const linkRe = /\[([^\]]*)\]\(([^)]*)$/g;
    let m: RegExpExecArray | null;
    while ((m = linkRe.exec(line.text)) !== null) {
      const url = m[2];
      if (!url.includes(')')) {
        result.push({
          from: line.from + m.index,
          to: line.from + m.index + m[0].length,
          severity: 'error',
          message: '未闭合的链接语法（缺少右括号）',
          source: 'markdown-lint',
        });
      }
    }
  }
  return result;
}

export function markdownLinter() {
  return (view: EditorView): readonly Diagnostic[] => {
    const doc = view.state.doc;
    const diagnostics: Diagnostic[] = [];

    const fenceDiag = checkUnclosedFence(doc);
    if (fenceDiag) diagnostics.push(fenceDiag);

    diagnostics.push(...checkInlineCode(doc));
    diagnostics.push(...checkHeadingSpace(doc));
    diagnostics.push(...checkLinkSyntax(doc));

    return diagnostics;
  };
}
