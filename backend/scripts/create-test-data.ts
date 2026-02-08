import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Creating test data...\n');

  try {
    // Create test business
    const business = await prisma.business.upsert({
      where: { id: 'test_biz_001' },
      update: {},
      create: {
        id: 'test_biz_001',
        name: 'Test Clinic',
        slug: 'test-clinic',
        email: 'clinic@example.com',
        phone: '+1555000001',
        address: '123 Main St',
        isActive: true
      }
    });
    console.log('✅ Business created:', business.name);

    // Create test services
    const services = await Promise.all([
      prisma.service.upsert({
        where: { id: 'svc_001' },
        update: {},
        create: {
          id: 'svc_001',
          name: 'Dental Cleaning',
          description: 'Professional teeth cleaning',
          duration: 30,
          price: 75.00,
          color: '#3B82F6',
          active: true,
          businessId: 'test_biz_001'
        }
      }),
      prisma.service.upsert({
        where: { id: 'svc_002' },
        update: {},
        create: {
          id: 'svc_002',
          name: 'Root Canal',
          description: 'Root canal treatment',
          duration: 60,
          price: 250.00,
          color: '#EF4444',
          active: true,
          businessId: 'test_biz_001'
        }
      }),
      prisma.service.upsert({
        where: { id: 'svc_003' },
        update: {},
        create: {
          id: 'svc_003',
          name: 'Whitening',
          description: 'Teeth whitening service',
          duration: 45,
          price: 150.00,
          color: '#F59E0B',
          active: true,
          businessId: 'test_biz_001'
        }
      })
    ]);
    console.log('✅ Services created:', services.map(s => s.name).join(', '));

    // Create settings
    const settings = await prisma.settings.upsert({
      where: { businessId: 'test_biz_001' },
      update: {},
      create: {
        id: 'settings_001',
        businessName: 'Test Clinic',
        workStart: '09:00',
        workEnd: '18:00',
        lunchStart: '13:00',
        lunchEnd: '14:00',
        slotDuration: 30,
        bufferTime: 5,
        businessId: 'test_biz_001'
      }
    });
    console.log('✅ Settings created');

    // Create work periods (Mon-Fri)
    const workPeriods = await Promise.all(
      [1, 2, 3, 4, 5].map((day, idx) =>
        prisma.workPeriod.upsert({
          where: { id: `wp_00${idx + 1}` },
          update: {},
          create: {
            id: `wp_00${idx + 1}`,
            dayOfWeek: day,
            startTime: '09:00',
            endTime: '18:00',
            isActive: true,
            businessId: 'test_biz_001'
          }
        })
      )
    );
    console.log('✅ Work periods created (Mon-Fri 9am-6pm)');

    // Add WhatsApp configuration
    const whatsappConfig = await prisma.whatsAppBusinessPhone.upsert({
      where: { businessId: 'test_biz_001' },
      update: {},
      create: {
        id: 'wa_001',
        phoneNumber: '+14155238886',
        businessId: 'test_biz_001',
        twilioSid: 'SKc59f2ec33a090d1ae18d6ec3f0ac6ea1',
        isActive: true
      }
    });
    console.log('✅ WhatsApp configured for business');

    console.log('\n' + '='.repeat(60));
    console.log('TEST DATA READY! 🎉');
    console.log('='.repeat(60));
    console.log('\nBusiness Details:');
    console.log('  ID:', business.id);
    console.log('  Name:', business.name);
    console.log('  WhatsApp Number:', '+14155238886');
    console.log('\nServices Available:');
    services.forEach(s => {
      console.log(`  • ${s.name} (${s.duration}min) - $${s.price}`);
    });
    console.log('\nWorking Hours:');
    console.log('  Monday - Friday: 9:00 AM - 6:00 PM');
    console.log('  Lunch Break: 1:00 PM - 2:00 PM');
    console.log('\nNext Steps:');
    console.log('  1. Start the server: npm run dev');
    console.log('  2. Configure Twilio webhook: https://console.twilio.com');
    console.log('  3. Send a message to +14155238886 on WhatsApp');
    console.log('  4. Watch the bot respond!');
    console.log('='.repeat(60) + '\n');

  } catch (error) {
    console.error('Error creating test data:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main();
