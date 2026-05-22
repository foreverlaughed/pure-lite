import { describe, it, expect } from 'vitest';
import { stripMarkdown, countWords } from './word-count';

describe('stripMarkdown', () => {
  it('removes ATX heading markers', () => {
    expect(stripMarkdown('# Title')).toBe('Title');
    expect(stripMarkdown('## Subtitle')).toBe('Subtitle');
    expect(stripMarkdown('###### Small')).toBe('Small');
  });

  it('removes italic markers', () => {
    expect(stripMarkdown('*italic*')).toBe('italic');
    expect(stripMarkdown('_italic_')).toBe('italic');
  });

  it('removes __ and ** bold markers', () => {
    expect(stripMarkdown('**bold**')).toBe('bold');
    expect(stripMarkdown('__bold__')).toBe('bold');
  });

  it('removes strikethrough markers', () => {
    expect(stripMarkdown('~~strike~~')).toBe('strike');
  });

  it('removes fenced code blocks entirely', () => {
    const input = 'some text\n```js\nconst x = 1;\n```\nmore text';
    const result = stripMarkdown(input);
    expect(result).not.toContain('const x = 1');
    expect(result).toContain('some text');
    expect(result).toContain('more text');
  });

  it('removes inline code markers but keeps content', () => {
    expect(stripMarkdown('text `code` here')).toBe('text code here');
  });

  it('removes link syntax keeping link text', () => {
    expect(stripMarkdown('[text](https://example.com)')).toBe('text');
  });

  it('removes image syntax keeping alt text', () => {
    expect(stripMarkdown('![alt](image.png)')).toBe('alt');
  });

  it('removes unordered list markers', () => {
    expect(stripMarkdown('- item 1\n- item 2')).toBe('item 1\nitem 2');
    expect(stripMarkdown('* item 1\n* item 2')).toBe('item 1\nitem 2');
  });

  it('removes ordered list markers', () => {
    expect(stripMarkdown('1. first\n2. second')).toBe('first\nsecond');
  });

  it('removes blockquote markers', () => {
    expect(stripMarkdown('> quote text')).toBe('quote text');
  });

  it('removes horizontal rules', () => {
    expect(stripMarkdown('---\n***\n___')).toBe('');
  });

  it('collapses multiple newlines into one', () => {
    const result = stripMarkdown('para 1\n\n\n\npara 2');
    expect(result).toBe('para 1\npara 2');
  });

  it('trims whitespace', () => {
    expect(stripMarkdown('  \n# Title\n  ')).toBe('Title');
  });

  it('returns empty string for empty input', () => {
    expect(stripMarkdown('')).toBe('');
  });

  it('returns empty string for markdown-only input', () => {
    expect(stripMarkdown('***')).toBe('');
    expect(stripMarkdown('---')).toBe('');
  });

  it('preserves CJK text', () => {
    const result = stripMarkdown('**中文** 和 *测试*');
    expect(result).toBe('中文 和 测试');
  });

  it('removes task list markers', () => {
    expect(stripMarkdown('- [x] done\n- [ ] todo')).toBe('done\ntodo');
  });

  it('handles mixed inline formatting', () => {
    expect(stripMarkdown('**bold** and *italic* and `code`')).toBe('bold and italic and code');
  });

  it('does not double-collapse already single newlines', () => {
    const result = stripMarkdown('line 1\nline 2\nline 3');
    expect(result).toBe('line 1\nline 2\nline 3');
  });

  it('preserves consecutive dots that could be confused with ordered lists', () => {
    expect(stripMarkdown('version 1.2.3')).toBe('version 1.2.3');
  });
});

describe('countWords', () => {
  it('counts English words', () => {
    expect(countWords('hello world')).toBe(2);
    expect(countWords('one two three four')).toBe(4);
  });

  it('counts CJK characters as individual words', () => {
    expect(countWords('中文测试')).toBe(4);
    expect(countWords('你好世界')).toBe(4);
  });

  it('counts mixed CJK and English', () => {
    expect(countWords('hello 世界')).toBe(3);
    expect(countWords('你好 world 测试')).toBe(5);
  });

  it('returns 0 for empty string', () => {
    expect(countWords('')).toBe(0);
  });

  it('returns 0 for whitespace-only string', () => {
    expect(countWords('   \n  \t  ')).toBe(0);
  });

  it('returns 0 for pure markdown markers after stripping', () => {
    expect(countWords('###\n---\n***')).toBe(0);
  });

  it('strips markdown before counting', () => {
    expect(countWords('**bold** and *italic*')).toBe(3);
    expect(countWords('# Title\n\nParagraph content.')).toBe(3);
    expect(countWords('- list item\n- another')).toBe(3);
  });

  it('handles numbers as words', () => {
    expect(countWords('test 123 foo')).toBe(3);
  });

  it('handles punctuation without counting it', () => {
    expect(countWords('hello, world! test...')).toBe(3);
  });

  it('counts text inside links after stripping', () => {
    expect(countWords('[link text](url)')).toBe(2);
  });

  it('counts text inside code blocks after stripping', () => {
    const md = 'Text before\n```\ncode content\n```\nText after';
    expect(countWords(md)).toBe(4);
  });

  it('handles real-world markdown documents', () => {
    const md = '# Meeting Notes\n\n## Agenda\n\n- Review project status\n- Discuss **budget**\n- Plan next steps\n\n> Key decision: proceed with implementation';
    const count = countWords(md);
    expect(count).toBeGreaterThan(0);
  });

  it('handles very long documents efficiently', () => {
    const lines = Array.from({ length: 100 }, (_, i) => `- list item ${i}`);
    const doc = lines.join('\n');
    const count = countWords(doc);
    expect(count).toBeGreaterThan(100);
  });
});
