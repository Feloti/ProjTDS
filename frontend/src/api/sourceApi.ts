import http from './http';
import type { Source } from '../types/model';

export interface SourceInput {
  name: string;
  url: string;
  active: boolean;
}

export async function findAll(): Promise<Source[]> {
  const response = await http.get<Source[]>('/sources');
  return response.data;
}

export async function findById(id: number): Promise<Source> {
  const response = await http.get<Source>(`/sources/${id}`);
  return response.data;
}

export async function create(data: SourceInput): Promise<Source> {
  const response = await http.post<Source>('/sources', data);
  return response.data;
}

export async function update(id: number, data: SourceInput): Promise<Source> {
  const response = await http.put<Source>(`/sources/${id}`, data);
  return response.data;
}

export async function remove(id: number): Promise<void> {
  await http.delete(`/sources/${id}`);
}



