import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';
import * as authApi from '../api/authApi';
import { TOKEN_KEY } from '../api/http';
import type { TokenPayload } from '../types/model';

interface AuthContextData {
  token: string | null;
  userId: number | null;
  name: string | null;
  authorities: string[];
  login: (email: string, password: string) => Promise<void>;
  register: (userName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
}

const AuthContext = createContext<AuthContextData | undefined>(undefined);

function decodeToken(rawToken: string): TokenPayload | null {
  try {
    const decoded = jwtDecode<TokenPayload>(rawToken);
    if (typeof decoded.userId !== 'number' || !Array.isArray(decoded.authorities)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function readStoredToken(): string | null {
  const stored = localStorage.getItem(TOKEN_KEY);
  if (!stored) {
    return null;
  }
  if (!decodeToken(stored)) {
    localStorage.removeItem(TOKEN_KEY);
    return null;
  }
  return stored;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => readStoredToken());

  const payload = token ? decodeToken(token) : null;
  const userId = payload ? payload.userId : null;
  const name = payload ? payload.name : null;
  const authorities = payload ? payload.authorities : [];

  async function login(email: string, password: string): Promise<void> {
    const data = await authApi.login(email, password);
    localStorage.setItem(TOKEN_KEY, data.access_token);
    setToken(data.access_token);
  }

  async function register(userName: string, email: string, password: string): Promise<void> {
    await authApi.register(userName, email, password);
    await login(email, password);
  }

  async function logout(): Promise<void> {
    try {
      await authApi.logout();
    } catch {
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
    }
  }

  function hasPermission(permission: string): boolean {
    return authorities.includes(permission);
  }

  return (
    <AuthContext.Provider
      value={{ token, userId, name, authorities, login, register, logout, hasPermission }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextData {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
}
