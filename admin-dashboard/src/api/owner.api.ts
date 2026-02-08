import { apiClient } from './client';
import type { OwnerAuthResponse, Owner, Business, PlatformStats } from '@/types';

// Owner Authentication
export async function ownerLogin(
  email: string,
  password: string
): Promise<OwnerAuthResponse> {
  const { data } = await apiClient.post<OwnerAuthResponse>('/owner/login', {
    email,
    password,
  });
  return data;
}

export async function getCurrentOwner(): Promise<Owner> {
  const { data } = await apiClient.get<Owner>('/owner/me');
  return data;
}

// Platform Stats
export async function getPlatformStats(): Promise<PlatformStats> {
  const { data } = await apiClient.get<PlatformStats>('/owner/dashboard');
  return data;
}

// Business Management
export async function getAllBusinesses(): Promise<Business[]> {
  const { data } = await apiClient.get<Business[]>('/owner/businesses');
  return data;
}

export async function getBusinessById(id: string): Promise<Business> {
  const { data } = await apiClient.get<Business>(`/owner/businesses/${id}`);
  return data;
}

export interface CreateBusinessInput {
  name: string;
  slug: string;
  email: string;
  phone?: string;
  address?: string;
  logo?: string;
  // Admin user details
  adminEmail?: string;
  adminPassword?: string;
  adminName?: string;
}

export async function createBusiness(input: CreateBusinessInput): Promise<Business> {
  const { data } = await apiClient.post<Business>('/owner/businesses', input);
  return data;
}

export async function updateBusiness(
  id: string,
  input: Partial<CreateBusinessInput>
): Promise<Business> {
  const { data } = await apiClient.put<Business>(`/owner/businesses/${id}`, input);
  return data;
}

export async function toggleBusinessActive(
  id: string,
  isActive: boolean
): Promise<Business> {
  const { data } = await apiClient.patch<Business>(`/owner/businesses/${id}/toggle`, {
    isActive,
  });
  return data;
}

export async function deleteBusiness(id: string): Promise<void> {
  await apiClient.delete(`/owner/businesses/${id}`);
}
