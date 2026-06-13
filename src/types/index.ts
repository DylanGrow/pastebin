export type SyntaxLang =
  | 'plain' | 'javascript' | 'typescript' | 'python' | 'bash' | 'json'
  | 'html' | 'css' | 'sql' | 'markdown' | 'rust' | 'go' | 'yaml';

export type ExpiryOption = '1h' | '24h' | '7d' | '30d' | 'never';

export interface Paste {
  id: string;
  content: string;
  lang: SyntaxLang;
  title: string;
  createdAt: number;
  expiresAt: number | null;
  views: number;
  burnAfterRead: boolean;
}

export interface CreatePastePayload {
  content: string;
  lang: SyntaxLang;
  title: string;
  expiry: ExpiryOption;
  burnAfterRead: boolean;
}
