import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function listBusinesses() {
  try {
    const businesses = await prisma.business.findMany({
      include: {
        whatsappPhone: true,
        services: { where: { active: true } }
      }
    });

    console.log('\n' + '='.repeat(80));
    console.log('BUSINESSES IN SYSTEM');
    console.log('='.repeat(80) + '\n');

    for (const biz of businesses) {
      console.log(`📍 ${biz.name}`);
      console.log(`   ID: ${biz.id}`);
      console.log(`   Slug: ${biz.slug}`);
      console.log(`   Email: ${biz.email}`);
      console.log(`   Active: ${biz.isActive}`);

      if (biz.whatsappPhone) {
        console.log(`   ✅ WhatsApp: ${biz.whatsappPhone.phoneNumber}`);
      } else {
        console.log(`   ❌ WhatsApp: Not configured`);
      }

      if (biz.services.length > 0) {
        console.log(`   Services: ${biz.services.map(s => s.name).join(', ')}`);
      }

      console.log();
    }

    console.log('='.repeat(80) + '\n');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

listBusinesses();
