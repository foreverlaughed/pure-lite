import { describe, it, expect, vi, afterEach } from 'vitest';
import { getAvailableModes, getModeLabel, isModeAvailable } from './view-mode';
import { render, fireEvent, cleanup } from '@testing-library/svelte';
import ViewModeSwitcher from './ViewModeSwitcher.svelte';

afterEach(() => {
  cleanup();
});

describe('ViewModeSwitcher - mode availability', () => {
  it('provides 4 modes for markdown files', () => {
    const modes = getAvailableModes('md');
    expect(modes).toEqual(['edit', 'split', 'preview', 'wysiwyg']);
  });

  it('provides only edit mode for txt files', () => {
    const modes = getAvailableModes('txt');
    expect(modes).toEqual(['edit']);
  });

  it('checks individual mode availability for markdown', () => {
    expect(isModeAvailable('edit', 'md')).toBe(true);
    expect(isModeAvailable('split', 'md')).toBe(true);
    expect(isModeAvailable('preview', 'md')).toBe(true);
    expect(isModeAvailable('wysiwyg', 'md')).toBe(true);
  });

  it('checks individual mode availability for txt', () => {
    expect(isModeAvailable('edit', 'txt')).toBe(true);
    expect(isModeAvailable('split', 'txt')).toBe(false);
    expect(isModeAvailable('preview', 'txt')).toBe(false);
    expect(isModeAvailable('wysiwyg', 'txt')).toBe(false);
  });
});

describe('ViewModeSwitcher - mode labels', () => {
  it('returns correct Chinese labels for all modes', () => {
    expect(getModeLabel('edit')).toBe('编辑');
    expect(getModeLabel('split')).toBe('分栏');
    expect(getModeLabel('preview')).toBe('预览');
    expect(getModeLabel('wysiwyg')).toBe('Typora模式');
  });
});

describe('ViewModeSwitcher - source structure', () => {
  it('renders buttons for each available mode in template', () => {
    const { readFileSync } = require('fs');
    const { resolve } = require('path');
    const source = readFileSync(resolve(__dirname, 'ViewModeSwitcher.svelte'), 'utf-8');
    expect(source).toContain('{#each modes as mode}');
    expect(source).toContain('<button');
    expect(source).toContain('{getModeLabel(mode)}');
  });

  it('handles mode change via onclick handler', () => {
    const { readFileSync } = require('fs');
    const { resolve } = require('path');
    const source = readFileSync(resolve(__dirname, 'ViewModeSwitcher.svelte'), 'utf-8');
    expect(source).toContain('onclick');
    expect(source).toContain('onModeChange');
  });

  it('marks active mode with active class', () => {
    const { readFileSync } = require('fs');
    const { resolve } = require('path');
    const source = readFileSync(resolve(__dirname, 'ViewModeSwitcher.svelte'), 'utf-8');
    expect(source).toContain('class:active');
  });

  it('disables buttons for unavailable modes', () => {
    const { readFileSync } = require('fs');
    const { resolve } = require('path');
    const source = readFileSync(resolve(__dirname, 'ViewModeSwitcher.svelte'), 'utf-8');
    expect(source).toContain('class:disabled');
    expect(source).toContain('disabled=');
  });
});

describe('ViewModeSwitcher - component rendering', () => {
  it('renders all 4 mode buttons for markdown files', () => {
    const { getByText } = render(ViewModeSwitcher, {
      props: { currentMode: 'edit', fileType: 'md' },
    });
    expect(getByText('编辑')).toBeTruthy();
    expect(getByText('分栏')).toBeTruthy();
    expect(getByText('预览')).toBeTruthy();
    expect(getByText('Typora模式')).toBeTruthy();
  });

  it('renders only edit mode for txt files', () => {
    const { getByText, queryByText } = render(ViewModeSwitcher, {
      props: { currentMode: 'edit', fileType: 'txt' },
    });
    expect(getByText('编辑')).toBeTruthy();
    expect(queryByText('分栏')).toBeNull();
    expect(queryByText('预览')).toBeNull();
    expect(queryByText('Typora模式')).toBeNull();
  });

  it('marks the current mode button as active', () => {
    const { container } = render(ViewModeSwitcher, {
      props: { currentMode: 'preview', fileType: 'md' },
    });
    const activeBtn = container.querySelector('.active');
    expect(activeBtn).toBeTruthy();
    expect(activeBtn?.textContent).toBe('预览');
  });

  it('calls onModeChange when clicking a different mode', async () => {
    const onModeChange = vi.fn();
    const { getByText } = render(ViewModeSwitcher, {
      props: { currentMode: 'edit', fileType: 'md', onModeChange },
    });
    await fireEvent.click(getByText('分栏'));
    expect(onModeChange).toHaveBeenCalledWith('split');
  });

  it('does not call onModeChange when clicking the current mode', async () => {
    const onModeChange = vi.fn();
    const { getByText } = render(ViewModeSwitcher, {
      props: { currentMode: 'edit', fileType: 'md', onModeChange },
    });
    await fireEvent.click(getByText('编辑'));
    expect(onModeChange).not.toHaveBeenCalled();
  });
});
