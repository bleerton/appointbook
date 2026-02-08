import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function debugConversation() {
  try {
    // Get the latest conversation (by createdAt)
    const conversation = await prisma.whatsAppConversation.findFirst({
      include: {
        messages: {
          orderBy: { createdAt: 'asc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    if (!conversation) {
      console.log('No conversation found for +38649646292');
      return;
    }

    console.log('\n' + '='.repeat(70));
    console.log('CONVERSATION DEBUG INFO');
    console.log('='.repeat(70));

    console.log('\nConversation Details:');
    console.log(`  ID: ${conversation.id}`);
    console.log(`  Phone: ${conversation.whatsappPhone}`);
    console.log(`  Current State: ${conversation.state}`);
    console.log(`  Context:`, JSON.stringify(conversation.context, null, 2));
    console.log(`  Created: ${conversation.createdAt}`);
    console.log(`  Last Message: ${conversation.lastMessageAt}`);

    console.log('\nMessage History:');
    console.log('-'.repeat(70));
    for (const msg of conversation.messages) {
      const role = msg.role === 'user' ? '👤 USER' : '🤖 BOT';
      const content = msg.content.substring(0, 80);
      const isLonger = msg.content.length > 80 ? '...' : '';
      console.log(`[${msg.createdAt.toLocaleTimeString()}] ${role}: ${content}${isLonger}`);
    }
    console.log('-'.repeat(70));

    console.log('\n' + '='.repeat(70) + '\n');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugConversation();
