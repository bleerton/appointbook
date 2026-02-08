import { apiClient } from './client';
import type { Client, PaginatedResponse } from '@/types';

export async function getClients(options?: {
  search?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResponse<Client>> {
  const params = new URLSearchParams();
  if (options?.search) params.append('search', options.search);
  if (options?.page) params.append('page', options.page.toString());
  if (options?.limit) params.append('limit', options.limit.toString());

  const { data } = await apiClient.get<PaginatedResponse<Client>>(
    `/clients?${params.toString()}`
  );
  return data;
}

export async function getClientById(id: string): Promise<Client> {
  const { data } = await apiClient.get<Client>(`/clients/${id}`);
  return data;
}

export async function createClient(input: {
  phone: string;
  name: string;
  email?: string;
  notes?: string;
}): Promise<Client> {
  const { data } = await apiClient.post<Client>('/clients', input);
  return data;
}

export async function updateClient(
  id: string,
  input: Partial<{
    phone: string;
    name: string;
    email: string;
    notes: string;
  }>
): Promise<Client> {
  const { data } = await apiClient.put<Client>(`/clients/${id}`, input);
  return data;
}

export async function deleteClient(id: string): Promise<void> {
  await apiClient.delete(`/clients/${id}`);
}
