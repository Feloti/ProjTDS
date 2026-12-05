import http from './http';
import type { Category } from '../types/model';

export interface CategoryInput {
  name: string;
  active: boolean;
}

export async function findAll(): Promise<Category[]> {
  const response = await http.get<Category[]>('/categories');
  return response.data;
}

export async function findById(id: number): Promise<Category> {
  const response = await http.get<Category>(`/categories/${id}`);
  return response.data;
}

export async function create(data: CategoryInput): Promise<Category> {
  const response = await http.post<Category>('/categories', data);
  return response.data;
}

export async function update(id: number, data: CategoryInput): Promise<Category> {
  const response = await http.put<Category>(`/categories/${id}`, data);
  return response.data;
}

export async function remove(id: number): Promise<void> {
  await http.delete(`/categories/${id}`);
}



