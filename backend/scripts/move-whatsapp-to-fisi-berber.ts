import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function moveWhatsApp() {
  try {
    console.log('\n' + '='.repeat(80));
    console.log('MOVING WHATSAPP FROM TEST CLINIC TO FISI BERBER');
    console.log('='.repeat(80) + '\n');

    // Delete from Test Clinic
    const deleted = await prisma.whatsAppBusinessPhone.deleteMany({
      where: { businessId: 'test_biz_001' }
    });
    console.log(`✅ Removed WhatsApp from Test Clinic (${deleted.count} record removed)\n`);

    // Create for Fisi Berber
    const result = await prisma.whatsAppBusinessPhone.create({
      data: {
        businessId: 'cml1ep0ro00013ifkzpijjd0g',
        phoneNumber: '+14155238886',
        twilioSid: 'AC57657fb381060f2a16b8004a53ddb65b',
        isActive: true
      }
    });

    console.log('✅ WhatsApp configured for Fisi Berber!');
    console.log(`   Phone: ${result.phoneNumber}`);
    console.log(`   Business: Fisi Berber (ID: cml1ep0ro00013ifkzpijjd0g)`);
    console.log(`   Active: ${result.isActive}\n`);

    console.log('📋 Next steps:');
    console.log(`   • People can message +14155238886 on WhatsApp`);
    console.log(`   • Appointments will be created for: Fisi Berber`);
    console.log(`   • Services available: Qethje`);
    console.log(`   • The server will read from the database automatically\n`);

    console.log('🔄 How it works:');
    console.log(`   1. User sends message to +14155238886`);
    console.log(`   2. System looks up business by phone number in database`);
    console.log(`   3. Finds: Fisi Berber business`);
    console.log(`   4. Creates appointment under that business\n`);

    console.log('='.repeat(80) + '\n');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

moveWhatsApp();
