import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Appointment Platform...\n');

  // Create Platform Owner (Super Admin)
  const ownerPassword = await bcrypt.hash('owner123', 10);
  const owner = await prisma.owner.upsert({
    where: { email: 'owner@appointbook.com' },
    update: {},
    create: {
      email: 'owner@appointbook.com',
      password: ownerPassword,
      name: 'Platform Owner',
    },
  });
  console.log('Created platform owner:', owner.email);

  // Create Demo Business
  const business = await prisma.business.upsert({
    where: { slug: 'demo-business' },
    update: {},
    create: {
      slug: 'demo-business',
      name: 'Demo Business',
      email: 'admin@demo-business.com',
      phone: '+1-555-0100',
      address: '123 Main Street, Anytown',
    },
  });
  console.log('Created business:', business.name);

  // Create Services
  const services = await Promise.all([
    prisma.service.upsert({
      where: { id: 'service-standard' },
      update: {},
      create: {
        id: 'service-standard',
        businessId: business.id,
        name: 'Standard Appointment',
        description: 'Regular 30-minute appointment',
        duration: 30,
        price: 50,
        color: '#3B82F6',
      },
    }),
    prisma.service.upsert({
      where: { id: 'service-premium' },
      update: {},
      create: {
        id: 'service-premium',
        businessId: business.id,
        name: 'Premium Session',
        description: 'Extended 60-minute session',
        duration: 60,
        price: 100,
        color: '#8B5CF6',
      },
    }),
    prisma.service.upsert({
      where: { id: 'service-quick' },
      update: {},
      create: {
        id: 'service-quick',
        businessId: business.id,
        name: 'Quick Consultation',
        description: 'Brief 15-minute consultation',
        duration: 15,
        price: 30,
        color: '#10B981',
      },
    }),
  ]);
  console.log(`Created ${services.length} services`);

  // Create Admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@demo-business.com' },
    update: {},
    create: {
      email: 'admin@demo-business.com',
      password: adminPassword,
      name: 'Alex Admin',
      role: 'ADMIN',
      phone: '+1-555-0105',
      businessId: business.id,
    },
  });
  console.log('Created admin:', admin.email);

  // Create Receptionist
  const receptionistPassword = await bcrypt.hash('receptionist123', 10);
  const receptionist = await prisma.user.upsert({
    where: { email: 'receptionist@demo-business.com' },
    update: {},
    create: {
      email: 'receptionist@demo-business.com',
      password: receptionistPassword,
      name: 'Sarah Johnson',
      role: 'RECEPTIONIST',
      phone: '+1-555-0101',
      businessId: business.id,
    },
  });
  console.log('Created receptionist:', receptionist.email);

  // Create Professionals
  const professionalPassword = await bcrypt.hash('professional123', 10);
  const professionals = await Promise.all([
    prisma.user.upsert({
      where: { email: 'mike@demo-business.com' },
      update: {},
      create: {
        email: 'mike@demo-business.com',
        password: professionalPassword,
        name: 'Mike Smith',
        role: 'PROFESSIONAL',
        phone: '+1-555-0102',
        businessId: business.id,
      },
    }),
    prisma.user.upsert({
      where: { email: 'raj@demo-business.com' },
      update: {},
      create: {
        email: 'raj@demo-business.com',
        password: professionalPassword,
        name: 'Raj Patel',
        role: 'PROFESSIONAL',
        phone: '+1-555-0103',
        businessId: business.id,
      },
    }),
  ]);
  console.log(`Created ${professionals.length} professionals`);

  // Create Clients
  const clients = await Promise.all([
    prisma.client.upsert({
      where: { id: 'client-1' },
      update: {},
      create: {
        id: 'client-1',
        businessId: business.id,
        name: 'John Doe',
        phone: '+1-555-1001',
        email: 'john.doe@example.com',
      },
    }),
    prisma.client.upsert({
      where: { id: 'client-2' },
      update: {},
      create: {
        id: 'client-2',
        businessId: business.id,
        name: 'Maria Garcia',
        phone: '+1-555-1003',
        email: 'maria.garcia@example.com',
      },
    }),
  ]);
  console.log(`Created ${clients.length} clients`);

  // Create sample Appointments
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const appointments = await Promise.all([
    prisma.appointment.create({
      data: {
        businessId: business.id,
        clientId: clients[0].id,
        serviceId: services[0].id,
        assignedDoctorId: professionals[0].id,
        createdByStaffId: receptionist.id,
        date: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        startTime: '09:00',
        endTime: '09:30',
        status: 'PENDING',
      },
    }),
    prisma.appointment.create({
      data: {
        businessId: business.id,
        clientId: clients[1].id,
        serviceId: services[1].id,
        assignedDoctorId: professionals[1].id,
        createdByStaffId: receptionist.id,
        date: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        startTime: '10:00',
        endTime: '11:00',
        status: 'CONFIRMED',
      },
    }),
  ]);
  console.log(`Created ${appointments.length} sample appointments`);

  // Create Features
  const features = await Promise.all([
    // Appointments
    prisma.feature.upsert({
      where: { key: 'appointments.view' },
      update: {},
      create: { key: 'appointments.view', name: 'View Appointments', category: 'appointments', description: 'View and list appointments' },
    }),
    prisma.feature.upsert({
      where: { key: 'appointments.create' },
      update: {},
      create: { key: 'appointments.create', name: 'Create Appointments', category: 'appointments', description: 'Create new appointments' },
    }),
    prisma.feature.upsert({
      where: { key: 'appointments.approve' },
      update: {},
      create: { key: 'appointments.approve', name: 'Approve Appointments', category: 'appointments', description: 'Approve pending appointments' },
    }),
    prisma.feature.upsert({
      where: { key: 'appointments.manage' },
      update: {},
      create: { key: 'appointments.manage', name: 'Manage Appointments', category: 'appointments', description: 'Full appointment management' },
    }),
    // Clients
    prisma.feature.upsert({
      where: { key: 'clients.view' },
      update: {},
      create: { key: 'clients.view', name: 'View Clients', category: 'clients', description: 'View client list' },
    }),
    prisma.feature.upsert({
      where: { key: 'clients.create' },
      update: {},
      create: { key: 'clients.create', name: 'Create Clients', category: 'clients', description: 'Create new clients' },
    }),
    prisma.feature.upsert({
      where: { key: 'clients.edit' },
      update: {},
      create: { key: 'clients.edit', name: 'Edit Clients', category: 'clients', description: 'Edit client information' },
    }),
    prisma.feature.upsert({
      where: { key: 'clients.delete' },
      update: {},
      create: { key: 'clients.delete', name: 'Delete Clients', category: 'clients', description: 'Delete client records' },
    }),
    // Staff
    prisma.feature.upsert({
      where: { key: 'staff.view' },
      update: {},
      create: { key: 'staff.view', name: 'View Staff', category: 'staff', description: 'View staff members' },
    }),
    prisma.feature.upsert({
      where: { key: 'staff.create' },
      update: {},
      create: { key: 'staff.create', name: 'Create Staff', category: 'staff', description: 'Create staff members' },
    }),
    prisma.feature.upsert({
      where: { key: 'staff.edit' },
      update: {},
      create: { key: 'staff.edit', name: 'Edit Staff', category: 'staff', description: 'Edit staff information' },
    }),
    prisma.feature.upsert({
      where: { key: 'staff.delete' },
      update: {},
      create: { key: 'staff.delete', name: 'Delete Staff', category: 'staff', description: 'Delete staff members' },
    }),
    // Settings
    prisma.feature.upsert({
      where: { key: 'settings.view' },
      update: {},
      create: { key: 'settings.view', name: 'View Settings', category: 'settings', description: 'View business settings' },
    }),
    prisma.feature.upsert({
      where: { key: 'settings.edit' },
      update: {},
      create: { key: 'settings.edit', name: 'Edit Settings', category: 'settings', description: 'Edit business settings' },
    }),
  ]);
  console.log(`Created ${features.length} features`);

  // Create Role Features (default permissions)
  const rolePermissions: Record<string, string[]> = {
    ADMIN: ['*'], // All features
    RECEPTIONIST: [
      'appointments.view',
      'appointments.create',
      'clients.view',
      'clients.create',
      'clients.edit',
      'settings.view',
    ],
    PROFESSIONAL: [
      'appointments.view',
      'appointments.create',
      'clients.view',
    ],
  };

  const allFeatures = await prisma.feature.findMany();

  for (const [role, permissions] of Object.entries(rolePermissions)) {
    for (const feature of allFeatures) {
      const enabled = permissions.includes('*') || permissions.includes(feature.key);
      try {
        await prisma.roleFeature.upsert({
          where: {
            role_featureId_businessId: {
              role: role as any,
              featureId: feature.id,
              businessId: business.id,
            },
          },
          update: { enabled },
          create: {
            role: role as any,
            featureId: feature.id,
            businessId: business.id,
            enabled,
          },
        });
      } catch (e) {
        // Unique constraint might fail on updates, that's okay
      }
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('APPOINTMENT PLATFORM - CREDENTIALS');
  console.log('='.repeat(60) + '\n');

  console.log('PLATFORM OWNER (Super Admin):');
  console.log('   Email:    owner@appointbook.com');
  console.log('   Password: owner123\n');

  console.log('BUSINESS: Demo Business\n');

  console.log('ADMIN:');
  console.log('   Email:    admin@demo-business.com');
  console.log('   Password: admin123\n');

  console.log('RECEPTIONIST:');
  console.log('   Email:    receptionist@demo-business.com');
  console.log('   Password: receptionist123\n');

  console.log('PROFESSIONALS:');
  professionals.forEach((p) => {
    console.log(`   Name:     ${p.name}`);
    console.log(`   Email:    ${p.email}`);
    console.log('   Password: professional123\n');
  });

  console.log('='.repeat(60));
  console.log('Database seeded successfully!');
  console.log('='.repeat(60));
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
