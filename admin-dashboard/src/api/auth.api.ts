import { apiClient, initializeCsrfToken } from './client';
import type { AuthResponse, User } from '@/types';

export async function login(
  email: string,
  password: string
): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', {
    email,
    password,
  });
  // Token is automatically set as httpOnly cookie by the server
  // Refresh CSRF token after successful login
  await initializeCsrfToken();
  return data;
}

export async function register(
  email: string,
  password: string,
  name: string
): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>('/auth/register', {
    email,
    password,
    name,
  });
  // Token is automatically set as httpOnly cookie by the server
  return data;
}

export async function getCurrentUser(): Promise<User> {
  const { data } = await apiClient.get<User>('/auth/me');
  return data;
}

export async function logout(): Promise<void> {
  await apiClient.post('/auth/logout');
}

export async function refreshToken(): Promise<void> {
  await apiClient.post('/auth/refresh');
  // New tokens are automatically set as httpOnly cookies by the server
}
