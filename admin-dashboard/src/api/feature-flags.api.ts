import { apiClient } from './client';

export interface Feature {
  id: string;
  key: string;
  name: string;
  description?: string;
  category: string;
}

export interface RoleFeature {
  id: string;
  role: string;
  featureId: string;
  feature: Feature;
  enabled: boolean;
  businessId: string;
}

export const featureFlagsApi = {
  getAllFeatures: () => apiClient.get<Feature[]>('/feature-flags'),

  getMyFeatures: () => apiClient.get<{ features: string[] }>('/feature-flags/my-features'),

  getRoleFeatures: (role: string) =>
    apiClient.get<RoleFeature[]>(`/feature-flags/role/${role}`),

  updateRoleFeatures: (
    role: string,
    features: Array<{ featureId: string; enabled: boolean }>
  ) =>
    apiClient.put<RoleFeature[]>(`/feature-flags/role/${role}`, {
      features,
    }),
};
