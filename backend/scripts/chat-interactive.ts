import { config } from 'dotenv-safe';
config();

import * as readline from 'readline';
import { processNaturalConversation } from '../src/services/natural-conversation.service.js';
import { prisma } from '../src/lib/prisma.js';

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log('\n🤖 WhatsApp Chatbot CLI Test');
  console.log('='.repeat(60));
  console.log('Business: Fisi Berber');
  console.log('Test Phone: +38699999999');
  console.log('='.repeat(60));
  console.log('\nChat with the bot. Type "exit" to quit.\n');

  const userPhone = '+38699999999';
  const businessId = 'cml1ep0ro00013ifkzpijjd0g';

  const prompt = () => {
    rl.question('📱 You: ', async (input) => {
      if (input.toLowerCase() === 'exit') {
        console.log('\n👋 Thanks for testing! Goodbye!\n');
        rl.close();
        await prisma.$disconnect();
        process.exit(0);
      }

      if (!input.trim()) {
        prompt();
        return;
      }

      try {
        const startTime = Date.now();
        const response = await processNaturalConversation(userPhone, businessId, input);
        const duration = Date.now() - startTime;

        console.log(`\n🤖 Bot: ${response}`);
        console.log(`   ⏱️  ${duration}ms\n`);
      } catch (error: any) {
        console.error(`\n❌ Error: ${error.message}\n`);
      }

      prompt();
    });
  };

  prompt();
}

main().catch(async (err) => {
  console.error('Error:', err);
  await prisma.$disconnect();
  process.exit(1);
});
