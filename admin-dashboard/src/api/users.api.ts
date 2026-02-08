import { apiClient } from './client';

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserInput {
  email: string;
  password: string;
  name: string;
  role: string;
  phone?: string;
}

export interface UpdateUserInput {
  email?: string;
  name?: string;
  role?: string;
  phone?: string;
  isActive?: boolean;
}

export const usersApi = {
  getAll: () => apiClient.get<User[]>('/users'),

  getById: (id: string) => apiClient.get<User>(`/users/${id}`),

  create: (input: CreateUserInput) =>
    apiClient.post<User>('/users', input),

  update: (id: string, input: UpdateUserInput) =>
    apiClient.put<User>(`/users/${id}`, input),

  delete: (id: string) => apiClient.delete(`/users/${id}`),

  activate: (id: string) =>
    apiClient.post<User>(`/users/${id}/activate`, {}),

  deactivate: (id: string) =>
    apiClient.post<User>(`/users/${id}/deactivate`, {}),

  getByRole: (role: string) =>
    apiClient.get<User[]>(`/users/role/${role}`),
};
