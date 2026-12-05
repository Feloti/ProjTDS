import http from './http';
import type { ImportResult, News, NewsFilter, NewsInput, Page } from '../types/model';

export function buildNewsSearchParams(
  filter: NewsFilter,
  page: number,
  size: number,
): Record<string, string | number> {
  const params: Record<string, string | number> = { page, size };

  if (filter.title && filter.title.trim() !== '') {
    params.title = filter.title.trim();
  }
  if (filter.categoryId !== undefined) {
    params.categoryId = filter.categoryId;
  }
  if (filter.sourceId !== undefined) {
    params.sourceId = filter.sourceId;
  }
  if (filter.startDate && filter.startDate !== '') {
    params.startDate = filter.startDate;
  }
  if (filter.endDate && filter.endDate !== '') {
    params.endDate = filter.endDate;
  }

  return params;
}

export async function search(
  filter: NewsFilter,
  page = 0,
  size = 10,
): Promise<Page<News>> {
  const response = await http.get<Page<News>>('/news', {
    params: buildNewsSearchParams(filter, page, size),
  });
  return response.data;
}

export async function findById(id: number): Promise<News> {
  const response = await http.get<News>(`/news/${id}`);
  return response.data;
}

export async function create(data: NewsInput): Promise<News> {
  const response = await http.post<News>('/news', data);
  return response.data;
}

export async function update(id: number, data: NewsInput): Promise<News> {
  const response = await http.put<News>(`/news/${id}`, data);
  return response.data;
}

export async function remove(id: number): Promise<void> {
  await http.delete(`/news/${id}`);
}

export async function importNews(category?: string): Promise<ImportResult> {
  const params = category ? { category } : undefined;
  const response = await http.post<ImportResult>('/news/import', null, { params });
  return response.data;
}



