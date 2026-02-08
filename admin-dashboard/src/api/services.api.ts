import { apiClient } from './client';
import type { Service } from '@/types';

export async function getServices(): Promise<Service[]> {
  const { data } = await apiClient.get<Service[]>('/services');
  return data;
}

export async function getServiceById(id: string): Promise<Service> {
  const { data } = await apiClient.get<Service>(`/services/${id}`);
  return data;
}

export async function createService(input: {
  name: string;
  description?: string;
  duration: number;
  price: number;
  color?: string;
}): Promise<Service> {
  const { data } = await apiClient.post<Service>('/services', input);
  return data;
}

export async function updateService(
  id: string,
  input: Partial<{
    name: string;
    description: string;
    duration: number;
    price: number;
    color: string;
    active: boolean;
  }>
): Promise<Service> {
  const { data } = await apiClient.put<Service>(`/services/${id}`, input);
  return data;
}

export async function deleteService(id: string): Promise<void> {
  await apiClient.delete(`/services/${id}`);
}
