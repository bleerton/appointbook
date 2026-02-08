import { CalendarDays, Users, Activity, TrendingUp, TrendingDown } from 'lucide-react';
import type { DashboardStats } from '@/types';
import { cn } from '@/lib/utils';

interface StatsCardsProps {
  stats: DashboardStats | null;
  isLoading: boolean;
}

export function StatsCards({ stats, isLoading }: StatsCardsProps) {
  const cards = [
    {
      title: "Total Clients",
      subtitle: "Active registered clients",
      value: "12.6k",
      realValue: stats?.totalClients,
      change: "+23%",
      trend: "up",
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
      pillArgs: "text-emerald-700 bg-emerald-100"
    },
    {
      title: "Today Appointments",
      subtitle: "Scheduled for today",
      value: "219",
      realValue: stats?.todayAppointments,
      change: "+13%",
      trend: "up",
      icon: CalendarDays,
      color: "text-rose-500",
      bg: "bg-rose-50",
      pillArgs: "text-emerald-700 bg-emerald-100"
    },
    {
      title: "This Week",
      subtitle: "Appointments this week",
      value: "45",
      realValue: stats?.weekAppointments,
      change: "+10%",
      trend: "up",
      icon: Activity,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      pillArgs: "text-emerald-700 bg-emerald-100"
    },
    {
      title: "Revenue",
      subtitle: "Total earnings",
      value: "$0",
      realValue: stats?.revenue,
      change: "+64%",
      trend: "up",
      icon: Activity,
      color: "text-gray-600",
      bg: "bg-gray-100",
      pillArgs: "text-amber-700 bg-amber-100"
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
      {cards.map((card, index) => (
        <div
          key={card.title}
          className="group relative flex flex-col justify-between overflow-hidden rounded-[20px] border border-border/40 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md h-[180px]"
          style={{ animationDelay: `${index * 100}ms` }}
        >
          {/* Top Section: Icon and Title */}
          <div className="space-y-4">
            <div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl transition-colors", card.bg, card.color)}>
              <card.icon className="h-6 w-6" />
            </div>

            <div className="space-y-1">
              <h3 className="font-semibold text-foreground text-base tracking-tight">{card.title}</h3>
              <p className="text-xs text-muted-foreground font-medium">{card.subtitle}</p>
            </div>
          </div>

          {/* Bottom Section: Value and Pill */}
          <div className="flex items-end justify-between mt-auto">
            {isLoading ? (
              <div className="h-8 w-24 bg-muted animate-pulse rounded-lg" />
            ) : (
              <span className="text-3xl font-bold text-foreground font-display tracking-tight">
                {card.realValue !== undefined ? card.realValue : card.value}
              </span>
            )}

            <div className={cn("flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold", card.pillArgs)}>
              {card.trend === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {card.change}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
