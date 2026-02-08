import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { apiClient } from '@/api/client';

interface FeatureFlagContextValue {
  features: string[];
  isFeatureEnabled: (featureKey: string) => boolean;
  isLoading: boolean;
  refresh: () => Promise<void>;
}

const FeatureFlagContext = createContext<FeatureFlagContextValue | undefined>(undefined);

export function FeatureFlagProvider({ children }: { children: ReactNode }) {
  const [features, setFeatures] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchFeatures = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.get('/feature-flags/my-features');
      setFeatures(response.data.features || []);
    } catch {
      setFeatures([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFeatures();
  }, []);

  const isFeatureEnabled = (featureKey: string) => {
    return features.includes(featureKey);
  };

  const refresh = async () => {
    await fetchFeatures();
  };

  const value: FeatureFlagContextValue = {
    features,
    isFeatureEnabled,
    isLoading,
    refresh,
  };

  return (
    <FeatureFlagContext.Provider value={value}>
      {children}
    </FeatureFlagContext.Provider>
  );
}

export function useFeatureFlag() {
  const context = useContext(FeatureFlagContext);
  if (context === undefined) {
    throw new Error('useFeatureFlag must be used within a FeatureFlagProvider');
  }
  return context;
}

// Helper component for conditional rendering based on feature flags
export function FeatureGate({
  feature,
  children,
  fallback = null,
}: {
  feature: string;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { isFeatureEnabled } = useFeatureFlag();

  if (isFeatureEnabled(feature)) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}
