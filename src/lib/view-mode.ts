import type { ViewMode } from './types';

const MODE_LABELS: Record<ViewMode, string> = {
  edit: '编辑',
  split: '分栏',
  preview: '预览',
  wysiwyg: 'Typora模式',
};

export function getAvailableModes(fileType: 'md' | 'txt'): ViewMode[] {
  if (fileType === 'md') return ['edit', 'split', 'preview', 'wysiwyg'];
  return ['edit'];
}

export function getDefaultMode(fileType: 'md' | 'txt'): ViewMode {
  return 'edit';
}

export function isModeAvailable(mode: ViewMode, fileType: 'md' | 'txt'): boolean {
  return getAvailableModes(fileType).includes(mode);
}

export function getModeLabel(mode: ViewMode): string {
  return MODE_LABELS[mode];
}
