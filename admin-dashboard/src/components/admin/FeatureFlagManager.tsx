import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { featureFlagsApi, RoleFeature, Feature } from '@/api/feature-flags.api';

const ROLES = ['ADMIN', 'RECEPTIONIST', 'PROFESSIONAL'];

export function FeatureFlagManager() {
  const [isLoading, setIsLoading] = useState(false);
  const [allFeatures, setAllFeatures] = useState<Feature[]>([]);
  const [roleFeatures, setRoleFeatures] = useState<Record<string, RoleFeature[]>>({});
  const [activeRole, setActiveRole] = useState('ADMIN');
  const [changes, setChanges] = useState<Record<string, boolean>>({});

  const loadFeatures = async () => {
    setIsLoading(true);
    try {
      const [featuresRes] = await Promise.all([
        featureFlagsApi.getAllFeatures(),
      ]);
      setAllFeatures(featuresRes.data);

      // Load role features for all roles
      const roleData: Record<string, RoleFeature[]> = {};
      for (const role of ROLES) {
        const res = await featureFlagsApi.getRoleFeatures(role);
        roleData[role] = res.data;
      }
      setRoleFeatures(roleData);
    } catch {
      // Load failed - features will remain empty
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFeatures();
  }, []);

  const handleToggle = (featureId: string, enabled: boolean) => {
    setChanges({
      ...changes,
      [featureId]: enabled,
    });
  };

  const handleSave = async () => {
    if (Object.keys(changes).length === 0) {
      alert('No changes to save');
      return;
    }

    setIsLoading(true);
    try {
      const featuresToUpdate = Object.entries(changes).map(([featureId, enabled]) => ({
        featureId,
        enabled,
      }));

      await featureFlagsApi.updateRoleFeatures(activeRole, featuresToUpdate);
      setChanges({});
      loadFeatures();
      alert('Features updated successfully');
    } catch {
      alert('Failed to update features');
    } finally {
      setIsLoading(false);
    }
  };

  const groupedFeatures = allFeatures.reduce(
    (acc, feature) => {
      if (!acc[feature.category]) {
        acc[feature.category] = [];
      }
      acc[feature.category].push(feature);
      return acc;
    },
    {} as Record<string, Feature[]>
  );

  const currentRoleFeatures = roleFeatures[activeRole] || [];
  const featureMap = new Map(currentRoleFeatures.map((rf) => [rf.featureId, rf]));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Feature Flag Management</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs value={activeRole} onValueChange={setActiveRole}>
          <TabsList>
            {ROLES.map((role) => (
              <TabsTrigger key={role} value={role}>
                {role.replace('_', ' ')}
              </TabsTrigger>
            ))}
          </TabsList>

          {ROLES.map((role) => (
            <TabsContent key={role} value={role} className="space-y-4">
              {isLoading ? (
                <div className="text-center py-4">Loading...</div>
              ) : (
                <>
                  {Object.entries(groupedFeatures).map(([category, features]) => (
                    <div key={category} className="border rounded-lg p-4">
                      <h3 className="font-semibold mb-3 capitalize">{category}</h3>
                      <div className="space-y-2">
                        {features.map((feature) => {
                          const roleFeature = featureMap.get(feature.id);
                          const isEnabled = changes[feature.id] !== undefined ? changes[feature.id] : roleFeature?.enabled;

                          return (
                            <div key={feature.id} className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                id={feature.id}
                                checked={isEnabled || false}
                                onChange={(e) =>
                                  handleToggle(feature.id, e.currentTarget.checked)
                                }
                                className="w-4 h-4"
                              />
                              <Label htmlFor={feature.id} className="flex-1 cursor-pointer">
                                <div className="font-medium">{feature.name}</div>
                                {feature.description && (
                                  <div className="text-sm text-gray-600">{feature.description}</div>
                                )}
                              </Label>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {Object.keys(changes).length > 0 && (
                    <Button
                      onClick={handleSave}
                      disabled={isLoading}
                      className="w-full"
                    >
                      {isLoading ? 'Saving...' : 'Save Changes'}
                    </Button>
                  )}
                </>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
