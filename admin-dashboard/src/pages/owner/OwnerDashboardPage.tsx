import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlatformStats } from '@/components/owner/PlatformStats';
import * as ownerApi from '@/api/owner.api';
import type { PlatformStats as PlatformStatsType, Business } from '@/types';
import { Building2, Users, Calendar } from 'lucide-react';

export function OwnerDashboardPage() {
  const [stats, setStats] = useState<PlatformStatsType | null>(null);
  const [recentBusinesses, setRecentBusinesses] = useState<Business[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsData, businessesData] = await Promise.all([
          ownerApi.getPlatformStats(),
          ownerApi.getAllBusinesses(),
        ]);
        setStats(statsData);
        setRecentBusinesses(businessesData.slice(0, 5));
      } catch {
        setError('Failed to load platform data. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-muted-foreground">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
          Platform Dashboard
        </h1>
        <p className="mt-1 text-muted-foreground">
          Overview of all businesses and platform metrics
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Stats */}
      {stats && <PlatformStats stats={stats} />}

      {/* Recent Businesses */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-amber-500" />
            Recent Businesses
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentBusinesses.length === 0 ? (
            <p className="text-muted-foreground">No businesses registered yet.</p>
          ) : (
            <div className="space-y-4">
              {recentBusinesses.map((business) => (
                <div
                  key={business.id}
                  className="flex items-center justify-between rounded-lg border border-border p-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                      <Building2 className="h-5 w-5 text-amber-500" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{business.name}</p>
                      <p className="text-sm text-muted-foreground">{business.slug}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Users className="h-4 w-4" />
                      {business._count?.users || 0}
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      {business._count?.appointments || 0}
                    </div>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        business.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {business.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
