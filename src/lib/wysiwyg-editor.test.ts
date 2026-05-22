// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeAll } from 'vitest';

vi.mock('@tauri-apps/api/core', () => ({
  invoke: vi.fn().mockResolvedValue(''),
}));

import { render } from '@testing-library/svelte';
import WysiwygEditor from './WysiwygEditor.svelte';

describe('WysiwygEditor - component rendering', () => {
  beforeAll(() => {
    vi.useFakeTimers();
  });

  it('renders the container div', async () => {
    const { container } = render(WysiwygEditor, {
      props: { path: '/test.md' },
    });
    await vi.runAllTimersAsync();
    const wysiwyg = container.querySelector('.wysiwyg-container');
    expect(wysiwyg).toBeTruthy();
  });

  it('accepts mode and fileType props', async () => {
    const { container } = render(WysiwygEditor, {
      props: { path: '/test.md', mode: 'wysiwyg', fileType: 'md' },
    });
    await vi.runAllTimersAsync();
    const wysiwyg = container.querySelector('.wysiwyg-container');
    expect(wysiwyg).toBeTruthy();
  });

  it('accepts txt fileType', async () => {
    const { container } = render(WysiwygEditor, {
      props: { path: '/test.txt', fileType: 'txt' },
    });
    await vi.runAllTimersAsync();
    const wysiwyg = container.querySelector('.wysiwyg-container');
    expect(wysiwyg).toBeTruthy();
  });
});
