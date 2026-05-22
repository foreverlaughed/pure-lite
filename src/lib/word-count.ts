export function stripMarkdown(md: string): string {
  return md
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[-*_]{3,}\s*$/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/_(.+?)_/g, '$1')
    .replace(/~~(.+?)~~/g, '$1')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`(.+?)`/g, '$1')
    .replace(/!?\[(.+?)\]\(.*?\)/g, '$1')
    .replace(/^[-*+]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/^>\s+/gm, '')
    .replace(/\[[ x]\]\s*/g, '')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

export function countWords(text: string): number {
  const cleaned = stripMarkdown(text);
  if (!cleaned) return 0;
  
  let count = 0;
  let i = 0;
  
  while (i < cleaned.length) {
    const char = cleaned[i];
    
    // Check if character is CJK (Chinese, Japanese, Korean)
    if (/[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/.test(char)) {
      count++;
      i++;
    } else if (/\s/.test(char)) {
      // Skip whitespace
      i++;
    } else if (/[a-zA-Z0-9]/.test(char)) {
      // Count English words
      while (i < cleaned.length && /[a-zA-Z0-9]/.test(cleaned[i])) {
        i++;
      }
      count++;
    } else {
      // Skip other characters
      i++;
    }
  }
  
  return count;
}
