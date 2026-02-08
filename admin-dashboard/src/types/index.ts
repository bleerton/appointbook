// Pagination types
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Business/Tenant types
export interface Business {
  id: string;
  name: string;
  slug: string;
  email: string;
  phone?: string;
  address?: string;
  logo?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    users: number;
    clients: number;
    appointments: number;
    services: number;
  };
}

// Owner (Platform Super Admin)
export interface Owner {
  id: string;
  email: string;
  name: string;
  role: 'OWNER';
  isOwner: true;
}

// Business User (staff)
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'RECEPTIONIST' | 'PROFESSIONAL';
  businessId?: string;
  business?: {
    id: string;
    name: string;
    slug: string;
  };
  phone?: string;
  isActive?: boolean;
  isOwner?: false;
}

// Combined user type for auth
export type AuthUser = User | Owner;

export interface Client {
  id: string;
  phone: string;
  name: string;
  email?: string;
  notes?: string;
  createdAt: string;
  _count?: {
    appointments: number;
  };
}

export interface Service {
  id: string;
  name: string;
  description?: string;
  duration: number;
  price: number;
  color: string;
  active: boolean;
}

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'IN_PROGRESS'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'NO_SHOW';

export interface Appointment {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  notes?: string;
  completedAt?: string;
  client: Client;
  service: Service;
  assignedDoctor?: User;
  assignedDoctorId?: string;
  createdByStaff?: User;
  createdByStaffId?: string;
  user?: User; // Legacy field
  createdAt: string;
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export interface DaySlots {
  date: string;
  slots: TimeSlot[];
}

export interface DashboardStats {
  todayAppointments: number;
  weekAppointments: number;
  totalClients: number;
  revenue: number;
}

export interface PlatformStats {
  totalBusinesses: number;
  activeBusinesses: number;
  totalUsers: number;
  totalAppointments: number;
}

export interface AuthResponse {
  user: AuthUser;
  // token is no longer returned - it's stored in httpOnly cookie
}

export interface OwnerAuthResponse {
  user: Owner;
  // token is no longer returned - it's stored in httpOnly cookie
}

// Public booking types
export interface PublicBusiness {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  phone?: string;
  address?: string;
  isActive: boolean;
}

export interface BookingInput {
  businessId: string;
  phone: string;
  name: string;
  email?: string;
  serviceId: string;
  date: string;
  startTime: string;
  notes?: string;
}

// Feature Flag types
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

// Settings types
export interface Settings {
  id: string;
  businessName: string;
  workStart: string;
  workEnd: string;
  lunchStart: string;
  lunchEnd: string;
  slotDuration: number;
  bufferTime: number;
  businessId: string;
}
