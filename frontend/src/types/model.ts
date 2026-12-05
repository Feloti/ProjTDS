export interface Category {
  id: number;
  name: string;
  active: boolean;
}

export interface Source {
  id: number;
  name: string;
  url: string;
  active: boolean;
}

export interface News {
  id: number;
  title: string;
  description: string | null;
  url: string;
  imageUrl: string | null;
  publishedAt: string | null;
  source: Source;
  category: Category;
}

export interface NewsInput {
  title: string;
  description?: string;
  url: string;
  imageUrl?: string;
  publishedAt?: string;
  source: { id: number };
  category: { id: number };
}

export interface NewsFilter {
  title?: string;
  categoryId?: number;
  sourceId?: number;
  startDate?: string;
  endDate?: string;
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface ReadHistory {
  id: number;
  readAt: string;
  news: News;
}

export interface ImportResult {
  imported: number;
  skipped: number;
  messages: string[];
}

export interface ApiError {
  userMessage: string;
  technicalDetail: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface TokenPayload {
  sub: string;
  exp: number;
  iat: number;
  userId: number;
  name: string;
  authorities: string[];
}



