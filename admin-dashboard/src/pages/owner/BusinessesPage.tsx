import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { BusinessTable } from '@/components/owner/BusinessTable';
import * as ownerApi from '@/api/owner.api';
import type { Business } from '@/types';
import { Plus, Building2 } from 'lucide-react';

export function BusinessesPage() {
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchBusinesses();
  }, []);

  async function fetchBusinesses() {
    try {
      const data = await ownerApi.getAllBusinesses();
      setBusinesses(data);
    } catch {
      // Fetch failed - businesses list will remain empty
    } finally {
      setIsLoading(false);
    }
  }

  async function handleToggleActive(id: string, isActive: boolean) {
    try {
      await ownerApi.toggleBusinessActive(id, isActive);
      fetchBusinesses();
    } catch {
      // Toggle failed silently
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to deactivate this business?')) {
      return;
    }
    try {
      await ownerApi.deleteBusiness(id);
      fetchBusinesses();
    } catch {
      // Delete failed silently
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-muted-foreground">Loading businesses...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
            Businesses
          </h1>
          <p className="mt-1 text-muted-foreground">
            Manage all registered businesses on the platform
          </p>
        </div>
        <Button
          onClick={() => navigate('/owner/businesses/new')}
          className="gap-2 bg-amber-500 hover:bg-amber-600"
        >
          <Plus className="h-4 w-4" />
          Add Business
        </Button>
      </div>

      {/* Businesses Table */}
      {businesses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16">
          <Building2 className="h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 font-display text-lg font-medium text-foreground">
            No businesses yet
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Get started by adding your first business
          </p>
          <Button
            onClick={() => navigate('/owner/businesses/new')}
            className="mt-4 gap-2 bg-amber-500 hover:bg-amber-600"
          >
            <Plus className="h-4 w-4" />
            Add Business
          </Button>
        </div>
      ) : (
        <BusinessTable
          businesses={businesses}
          onToggleActive={handleToggleActive}
          onEdit={(id) => navigate(`/owner/businesses/${id}`)}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
