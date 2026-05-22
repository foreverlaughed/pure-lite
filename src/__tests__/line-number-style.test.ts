import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const projectRoot = resolve(import.meta.dirname, '../..');
const appCss = readFileSync(resolve(projectRoot, 'src/app.css'), 'utf-8');
const appSvelte = readFileSync(resolve(projectRoot, 'src/App.svelte'), 'utf-8');

describe('行号区域样式', () => {
  describe('CSS 变量定义', () => {
    it('浅色主题定义 --line-number-bg 为 #F7F5F0', () => {
      expect(appCss).toContain('--line-number-bg: #F7F5F0');
    });

    it('浅色主题定义 --line-number-color 为 #999', () => {
      expect(appCss).toContain('--line-number-color: #999');
    });

    it('暗色主题定义 --line-number-bg 为 #2A2A2A', () => {
      expect(appCss).toContain('--line-number-bg: #2A2A2A');
    });

    it('暗色主题定义 --line-number-color 为 #555', () => {
      expect(appCss).toContain('--line-number-color: #555');
    });

    it('定义 --line-number-font-size 为 calc(var(--editor-font-size) - 2px)', () => {
      expect(appCss).toContain('--line-number-font-size: calc(var(--editor-font-size) - 2px)');
    });
  });

  describe('App.svelte CodeMirror 行号样式', () => {
    it('包含 .cm-gutters 样式并使用 --line-number-bg', () => {
      expect(appSvelte).toContain('.cm-gutters');
      expect(appSvelte).toContain('background-color: var(--line-number-bg)');
    });

    it('包含 .cm-lineNumbers 样式并使用 --line-number-color 和 --line-number-font-size', () => {
      expect(appSvelte).toContain('.cm-lineNumbers');
      expect(appSvelte).toContain('color: var(--line-number-color)');
      expect(appSvelte).toContain('font-size: var(--line-number-font-size)');
    });
  });
});
