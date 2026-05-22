export interface NoteInfo {
  path: string;
  name: string;
  content: string;
  modified_at: number;
  word_count: number;
  first_line: string;
  isExternal?: boolean;
}

export type ViewMode = 'edit' | 'split' | 'preview' | 'wysiwyg';

export interface EditorStateInfo {
  line: number;
  col: number;
  mode: string;
  encoding: string;
  fileSize: number;
}
