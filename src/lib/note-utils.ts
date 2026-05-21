export function getNoteExtension(path: string): '.md' | '.txt' {
  return path.endsWith('.md') ? '.md' : '.txt';
}

export function getNoteDir(path: string): string {
  const idx = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'));
  return path.substring(0, idx);
}

export function generateNoteName(existingNames: string[], type: 'md' | 'txt'): string {
  const ext = type === 'md' ? '.md' : '.txt';
  const base = '未命名笔记';

  if (!existingNames.includes(`${base}${ext}`)) {
    return `${base}${ext}`;
  }

  let i = 1;
  while (existingNames.includes(`${base} ${i}${ext}`)) {
    i++;
  }
  return `${base} ${i}${ext}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
