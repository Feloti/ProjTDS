import http from './http';
import type { TokenResponse } from '../types/model';

export async function login(email: string, password: string): Promise<TokenResponse> {
  const params = new URLSearchParams();
  params.append('grant_type', 'password');
  params.append('username', email);
  params.append('password', password);

  const response = await http.post<TokenResponse>('/oauth/token', params);
  return response.data;
}

export async function register(name: string, email: string, password: string): Promise<void> {
  await http.post('/auth/register', { name, email, password });
}

export async function logout(): Promise<void> {
  await http.delete('/tokens/revoke');
}



