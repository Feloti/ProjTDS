import http from './http';
import { buildNewsSearchParams } from './newsApi';
import type { Category, News, NewsFilter, Page, ReadHistory } from '../types/model';

export async function getPreferences(userId: number): Promise<Category[]> {
  const response = await http.get<Category[]>(`/users/${userId}/preferences`);
  return response.data;
}

export async function savePreferences(
  userId: number,
  categoryIds: number[],
): Promise<Category[]> {
  const response = await http.put<Category[]>(`/users/${userId}/preferences`, {
    categoryIds,
  });
  return response.data;
}

export async function getFavorites(userId: number): Promise<News[]> {
  const response = await http.get<News[]>(`/users/${userId}/favorites`);
  return response.data;
}

export async function addFavorite(userId: number, newsId: number): Promise<News> {
  const response = await http.post<News>(`/users/${userId}/favorites`, { newsId });
  return response.data;
}

export async function removeFavorite(userId: number, newsId: number): Promise<void> {
  await http.delete(`/users/${userId}/favorites/${newsId}`);
}

export async function getHistory(userId: number): Promise<ReadHistory[]> {
  const response = await http.get<ReadHistory[]>(`/users/${userId}/history`);
  return response.data;
}

export async function registerRead(userId: number, newsId: number): Promise<ReadHistory> {
  const response = await http.post<ReadHistory>(`/users/${userId}/history`, { newsId });
  return response.data;
}

export async function feed(
  userId: number,
  filter: NewsFilter,
  page = 0,
  size = 10,
): Promise<Page<News>> {
  const response = await http.get<Page<News>>(`/users/${userId}/feed`, {
    params: buildNewsSearchParams(filter, page, size),
  });
  return response.data;
}



