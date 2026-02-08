import { useAuthStore } from '@/stores/authStore';
import { AdminDashboard } from '@/components/roles/AdminDashboard';
import { ReceptionistDashboard } from '@/components/roles/ReceptionistDashboard';
import { ProfessionalDashboard } from '@/components/roles/ProfessionalDashboard';
import type { User } from '@/types';

export function DashboardPage() {
  const { user } = useAuthStore();
  const role = (user as User)?.role;

  switch (role) {
    case 'ADMIN':
      return <AdminDashboard />;
    case 'RECEPTIONIST':
      return <ReceptionistDashboard />;
    case 'PROFESSIONAL':
      return <ProfessionalDashboard />;
    default:
      return <AdminDashboard />;
  }
}
