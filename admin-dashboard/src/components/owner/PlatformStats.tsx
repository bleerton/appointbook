import { Card, CardContent } from '@/components/ui/card';
import { Building2, Users, Calendar, Activity } from 'lucide-react';
import type { PlatformStats as PlatformStatsType } from '@/types';

interface PlatformStatsProps {
  stats: PlatformStatsType;
}

export function PlatformStats({ stats }: PlatformStatsProps) {
  const statItems = [
    {
      name: 'Total Businesses',
      value: stats.totalBusinesses,
      icon: Building2,
      color: 'text-amber-500',
      bgColor: 'bg-amber-500/10',
    },
    {
      name: 'Active Businesses',
      value: stats.activeBusinesses,
      icon: Activity,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      name: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      name: 'Total Appointments',
      value: stats.totalAppointments,
      icon: Calendar,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statItems.map((item) => (
        <Card key={item.name}>
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className={`rounded-xl p-3 ${item.bgColor}`}>
                <item.icon className={`h-6 w-6 ${item.color}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{item.name}</p>
                <p className="font-display text-2xl font-semibold text-foreground">
                  {item.value.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
