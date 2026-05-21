export type ViewMode = 'edit' | 'split' | 'preview';

const MODE_LABELS: Record<ViewMode, string> = {
  edit: '编辑',
  split: '分栏',
  preview: '预览',
};

export function getAvailableModes(fileType: 'md' | 'txt'): ViewMode[] {
  if (fileType === 'md') return ['edit', 'split', 'preview'];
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
