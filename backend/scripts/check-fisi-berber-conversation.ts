import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkConversation() {
  try {
    const conversation = await prisma.whatsAppConversation.findFirst({
      where: {
        businessId: 'cml1ep0ro00013ifkzpijjd0g', // Fisi Berber ID
        whatsappPhone: '+17775551234'
      },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
        business: true
      }
    });

    if (!conversation) {
      console.log('❌ No conversation found for Fisi Berber');
      return;
    }

    console.log('\n' + '='.repeat(80));
    console.log('FISI BERBER WHATSAPP CONVERSATION');
    console.log('='.repeat(80) + '\n');

    console.log(`✅ Business: ${conversation.business.name}`);
    console.log(`   Phone: ${conversation.whatsappPhone}`);
    console.log(`   State: ${conversation.state}`);
    console.log(`   Context: ${JSON.stringify(conversation.context, null, 2)}\n`);

    console.log('Messages:');
    console.log('-'.repeat(80));
    for (const msg of conversation.messages) {
      const role = msg.role === 'user' ? '👤 USER' : '🤖 BOT';
      console.log(`${role}: ${msg.content.substring(0, 100)}`);
    }
    console.log('-'.repeat(80));

    console.log('\n' + '='.repeat(80) + '\n');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkConversation();
