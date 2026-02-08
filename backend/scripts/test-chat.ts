import { config } from 'dotenv-safe';
config();

import readline from 'readline';
import { processConversation } from '../src/services/conversation.service.js';
import { prisma } from '../src/lib/prisma.js';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function main() {
  console.log('🤖 WhatsApp Chatbot CLI Test');
  console.log('=' .repeat(50));
  console.log('Business: Fisi Berber');
  console.log('Phone: +38699999999 (test)');
  console.log('=' .repeat(50));
  console.log('\nType your messages to chat. Type "exit" to quit.\n');

  const userPhone = '+38699999999'; // Test phone number
  const businessId = 'cml1ep0ro00013ifkzpijjd0g'; // Fisi Berber business ID

  const askQuestion = () => {
    rl.question('You: ', async (input) => {
      if (input.toLowerCase() === 'exit') {
        console.log('\n👋 Goodbye!');
        await prisma.$disconnect();
        rl.close();
        process.exit(0);
      }

      if (!input.trim()) {
        askQuestion();
        return;
      }

      try {
        console.log('\n⏳ Processing...\n');
        const startTime = Date.now();

        const response = await processConversation(userPhone, businessId, input);

        const duration = Date.now() - startTime;
        console.log(`Bot: ${response}`);
        console.log(`⏱️  Response time: ${duration}ms\n`);
      } catch (error: any) {
        console.error(`\n❌ Error: ${error.message}\n`);
      }

      askQuestion();
    });
  };

  askQuestion();
}

main().catch(async (error) => {
  console.error('Fatal error:', error);
  await prisma.$disconnect();
  process.exit(1);
});
