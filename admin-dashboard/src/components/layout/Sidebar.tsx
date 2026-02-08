import { useState, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  Calendar,
  CalendarCheck,
  Users,
  UserRound,
  Settings,
  Briefcase,
  X,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import type { User } from '@/types';

const allNavItems = [
  { to: '/', icon: LayoutGrid, label: 'Dashboard', roles: ['ADMIN', 'RECEPTIONIST', 'PROFESSIONAL'] },
  { to: '/clients', icon: Users, label: 'Clients', roles: ['ADMIN', 'RECEPTIONIST', 'PROFESSIONAL'] },
  { to: '/staff', icon: UserRound, label: 'Team', roles: ['ADMIN'] },
  { to: '/appointments', icon: CalendarCheck, label: 'Appointments', roles: ['ADMIN', 'RECEPTIONIST', 'PROFESSIONAL'] },
  { to: '/calendar', icon: Calendar, label: 'Calendar', roles: ['ADMIN', 'RECEPTIONIST', 'PROFESSIONAL'] },
];

const allBottomItems = [
  { to: '/services', icon: Briefcase, label: 'Services', roles: ['ADMIN', 'RECEPTIONIST'] },
  { to: '/settings', icon: Settings, label: 'Settings', roles: ['ADMIN', 'RECEPTIONIST'] },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { logout, user } = useAuthStore();
  const [expanded, setExpanded] = useState(false);

  const userRole = (user as User)?.role || 'ADMIN';
  const navItems = useMemo(
    () => allNavItems.filter((item) => item.roles.includes(userRole)),
    [userRole]
  );
  const bottomItems = useMemo(
    () => allBottomItems.filter((item) => item.roles.includes(userRole)),
    [userRole]
  );

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        className={cn(
          'fixed left-0 top-0 z-50 flex h-screen flex-col border-r border-border/40 bg-card transition-all duration-300 ease-in-out',
          expanded ? 'w-64' : 'w-20',
          'lg:translate-x-0', // Fixed transform for desktop
          open ? 'translate-x-0' : '-translate-x-full' // Mobile transform
        )}
      >
        {/* Logo */}
        <div className="flex h-20 items-center px-4 border-b border-dashed border-border/40 transition-all duration-300">
          <div className={cn("flex items-center gap-3 w-full transition-all duration-300", expanded ? "justify-start pl-1" : "justify-center")}>
            <div className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <path d="M15 10.5a3 3 0 1 1-6 0h6Z" />
                <path d="M12 2a10 10 0 1 0 10 10" />
              </svg>
            </div>
            <div
              className={cn(
                'overflow-hidden transition-all duration-300 whitespace-nowrap',
                expanded ? 'w-auto opacity-100' : 'w-0 opacity-0 hidden'
              )}
            >
              <h1 className="font-display text-lg font-bold text-foreground">AppointBook</h1>
            </div>
          </div>

          {/* Mobile close button - absolute positioned to not break center layout */}
          <button
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg hover:bg-muted lg:hidden"
            onClick={onClose}
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 flex flex-col gap-2 p-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'group flex items-center h-12 rounded-xl transition-all duration-300 ease-in-out overflow-hidden',
                  'pl-3', // Fixed padding pins icon to center of collapsed state (28px + 24px icon = near 40px center)
                  isActive
                    ? 'bg-foreground text-background shadow-md'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )
              }
              title={!expanded ? item.label : undefined}
            >
              <item.icon className="flex-shrink-0 h-6 w-6" />
              <div
                className={cn(
                  'flex items-center whitespace-nowrap transition-all duration-300 ease-in-out',
                  expanded ? 'max-w-[200px] opacity-100 ml-3' : 'max-w-0 opacity-0 ml-0'
                )}
              >
                <span className="font-medium text-sm">{item.label}</span>
              </div>
            </NavLink>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="flex flex-col gap-2 p-4 border-t border-dashed border-border/40">
          {bottomItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center h-12 rounded-xl transition-all duration-300 ease-in-out overflow-hidden',
                  'pl-3',
                  isActive
                    ? 'bg-foreground text-background shadow-md'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )
              }
              title={!expanded ? item.label : undefined}
            >
              <item.icon className="flex-shrink-0 h-6 w-6" />
              <div
                className={cn(
                  'flex items-center whitespace-nowrap transition-all duration-300 ease-in-out',
                  expanded ? 'max-w-[200px] opacity-100 ml-3' : 'max-w-0 opacity-0 ml-0'
                )}
              >
                <span className="font-medium text-sm">{item.label}</span>
              </div>
            </NavLink>
          ))}

          <button
            onClick={() => logout()}
            className={cn(
              'flex items-center h-12 rounded-xl text-muted-foreground transition-all duration-300 ease-in-out overflow-hidden hover:bg-destructive/10 hover:text-destructive',
              'pl-3'
            )}
            title={!expanded ? "Log out" : undefined}
          >
            <LogOut className="flex-shrink-0 h-6 w-6" />
            <div
              className={cn(
                'flex items-center whitespace-nowrap transition-all duration-300 ease-in-out',
                expanded ? 'max-w-[200px] opacity-100 ml-3' : 'max-w-0 opacity-0 ml-0'
              )}
            >
              <span className="font-medium text-sm">Log out</span>
            </div>
          </button>
        </div>
      </aside>
    </>
  );
}
