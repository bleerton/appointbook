import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function configureWhatsApp() {
  try {
    console.log('\n' + '='.repeat(80));
    console.log('CONFIGURING WHATSAPP FOR FISI BERBER');
    console.log('='.repeat(80) + '\n');

    // Find Fisi Berber business
    const fisiBeberBiz = await prisma.business.findUnique({
      where: { id: 'cml1ep0ro00013ifkzpijjd0g' }
    });

    if (!fisiBeberBiz) {
      console.log('❌ Fisi Berber business not found');
      return;
    }

    console.log(`✅ Found business: ${fisiBeberBiz.name}`);
    console.log(`   ID: ${fisiBeberBiz.id}`);
    console.log(`   Slug: ${fisiBeberBiz.slug}\n`);

    // The WhatsApp number to use
    const whatsappNumber = '+14155238886'; // Your sandbox number
    const accountSid = 'AC57657fb381060f2a16b8004a53ddb65b'; // Your Twilio Account SID

    console.log(`📱 Configuring WhatsApp number: ${whatsappNumber}`);
    console.log(`   Account SID: ${accountSid}\n`);

    // Check if already configured
    const existing = await prisma.whatsAppBusinessPhone.findUnique({
      where: { businessId: fisiBeberBiz.id }
    });

    let result;
    if (existing) {
      console.log('⚠️  WhatsApp already configured for this business. Updating...\n');
      result = await prisma.whatsAppBusinessPhone.update({
        where: { businessId: fisiBeberBiz.id },
        data: {
          phoneNumber: whatsappNumber,
          twilioSid: accountSid,
          isActive: true
        }
      });
    } else {
      console.log('Creating new WhatsApp configuration...\n');
      result = await prisma.whatsAppBusinessPhone.create({
        data: {
          businessId: fisiBeberBiz.id,
          phoneNumber: whatsappNumber,
          twilioSid: accountSid,
          isActive: true
        }
      });
    }

    console.log('✅ WhatsApp configuration saved!');
    console.log(`   Phone: ${result.phoneNumber}`);
    console.log(`   Active: ${result.isActive}`);
    console.log(`   Created: ${result.createdAt}\n`);

    console.log('📋 What to do next:');
    console.log(`   1. People can now message +14155238886 on WhatsApp`);
    console.log(`   2. Appointments will be created for: Fisi Berber`);
    console.log(`   3. Services available: Qethje (or configure more in business settings)\n`);

    // Show current setup
    const updatedBiz = await prisma.business.findUnique({
      where: { id: fisiBeberBiz.id },
      include: {
        whatsappPhone: true,
        services: { where: { active: true } }
      }
    });

    if (updatedBiz) {
      console.log('Current Fisi Berber Setup:');
      console.log(`  WhatsApp: ${updatedBiz.whatsappPhone?.phoneNumber || 'Not configured'}`);
      console.log(`  Services: ${updatedBiz.services.map(s => s.name).join(', ')}`);
    }

    console.log('\n' + '='.repeat(80) + '\n');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

configureWhatsApp();
