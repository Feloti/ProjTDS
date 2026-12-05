import axios from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
import { jwtDecode } from 'jwt-decode';
import type { TokenPayload, TokenResponse } from '../types/model';

export const TOKEN_KEY = 'access_token';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

let refreshPromise: Promise<string> | null = null;

function isAuthEndpoint(url?: string): boolean {
  if (!url) {
    return false;
  }
  const path = url.split('?')[0];
  return path === '/oauth/token' || path === '/tokens/revoke' || path === '/auth/register';
}

function isTokenExpired(token: string): boolean {
  try {
    const decoded = jwtDecode<TokenPayload>(token);
    return !decoded.exp || decoded.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

function clearSessionAndRedirect(): void {
  localStorage.removeItem(TOKEN_KEY);
  if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
    window.location.href = '/login';
  }
}

async function refreshAccessToken(): Promise<string> {
  // Garante uma única chamada de refresh por vez mesmo com requisições paralelas
  if (!refreshPromise) {
    const params = new URLSearchParams();
    params.append('grant_type', 'refresh_token');

    refreshPromise = http
      .post<TokenResponse>('/oauth/token', params)
      .then((response) => {
        const newToken = response.data.access_token;
        localStorage.setItem(TOKEN_KEY, newToken);
        return newToken;
      })
      .catch((error: unknown) => {
        clearSessionAndRedirect();
        return Promise.reject(error);
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

http.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  if (isAuthEndpoint(config.url)) {
    return config;
  }

  let token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    return config;
  }

  if (isTokenExpired(token)) {
    token = await refreshAccessToken();
  }

  config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response) {
      if (error.response.status === 401) {
        clearSessionAndRedirect();
      } else if (error.response.status === 403) {
        alert('Você não tem permissão para executar esta ação.');
      }
    }
    return Promise.reject(error);
  },
);

export default http;
