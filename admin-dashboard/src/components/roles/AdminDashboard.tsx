import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { StaffManagement } from '@/components/admin/StaffManagement';
import { FeatureFlagManager } from '@/components/admin/FeatureFlagManager';
import {
  Users, Settings as SettingsIcon, Lock, Building2, Clock, User, ArrowRight,
  DollarSign, CalendarCheck, TrendingUp, AlertCircle,
} from 'lucide-react';
import * as appointmentsApi from '@/api/appointments.api';
import type { DashboardStats } from '@/types';

export function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('staff');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [pendingCount, setPendingCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setIsLoading(true);
    try {
      const [statsData, pendingData] = await Promise.all([
        appointmentsApi.getDashboardStats(),
        appointmentsApi.getPendingAppointments(),
      ]);
      setStats(statsData);
      setPendingCount(pendingData.length);
    } catch {
      // Failed to load stats
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Business overview and management</p>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="rounded-2xl border border-border/50 border-l-4 border-l-emerald-500 shadow-soft p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Revenue (Month)</p>
              <p className="text-3xl font-bold mt-2">
                {isLoading ? '...' : `$${(stats?.revenue ?? 0).toLocaleString()}`}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
              <DollarSign className="h-5 w-5 text-emerald-600" />
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/50 border-l-4 border-l-blue-500 shadow-soft p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">This Week</p>
              <p className="text-3xl font-bold mt-2">
                {isLoading ? '...' : stats?.weekAppointments ?? 0}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
              <CalendarCheck className="h-5 w-5 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="rounded-2xl border border-border/50 border-l-4 border-l-purple-500 shadow-soft p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Clients</p>
              <p className="text-3xl font-bold mt-2">
                {isLoading ? '...' : stats?.totalClients ?? 0}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50">
              <TrendingUp className="h-5 w-5 text-purple-600" />
            </div>
          </div>
        </Card>

        <Card
          className="rounded-2xl border border-border/50 border-l-4 border-l-amber-500 shadow-soft p-6 cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate('/appointments')}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Pending Approval</p>
              <p className="text-3xl font-bold mt-2">
                {isLoading ? '...' : pendingCount}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50">
              <AlertCircle className="h-5 w-5 text-amber-600" />
            </div>
          </div>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="staff" className="gap-2">
            <Users className="w-4 h-4" />
            Staff
          </TabsTrigger>
          <TabsTrigger value="features" className="gap-2">
            <Lock className="w-4 h-4" />
            Features
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-2">
            <SettingsIcon className="w-4 h-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="staff" className="space-y-4">
          <StaffManagement />
        </TabsContent>

        <TabsContent value="features" className="space-y-4">
          <FeatureFlagManager />
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="cursor-pointer transition-all hover:shadow-md" onClick={() => navigate('/settings?tab=schedule')}>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-50">
                    <Clock className="h-5 w-5 text-green-600" />
                  </div>
                  <CardTitle className="text-base">Schedule</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Set weekly availability and work hours</p>
                <Button variant="link" className="mt-2 h-auto p-0 text-primary">
                  Configure <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </CardContent>
            </Card>

            <Card className="cursor-pointer transition-all hover:shadow-md" onClick={() => navigate('/settings?tab=business')}>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
                    <Building2 className="h-5 w-5 text-blue-600" />
                  </div>
                  <CardTitle className="text-base">Business</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Update business name and operating hours</p>
                <Button variant="link" className="mt-2 h-auto p-0 text-primary">
                  Configure <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </CardContent>
            </Card>

            <Card className="cursor-pointer transition-all hover:shadow-md" onClick={() => navigate('/settings?tab=profile')}>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50">
                    <User className="h-5 w-5 text-purple-600" />
                  </div>
                  <CardTitle className="text-base">Profile</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Update your personal information</p>
                <Button variant="link" className="mt-2 h-auto p-0 text-primary">
                  Configure <ArrowRight className="ml-1 h-3 w-3" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
