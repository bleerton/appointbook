import { config } from 'dotenv-safe';
config();

import OpenAI from 'openai';

async function testOpenAI() {
  console.log('Testing OpenAI API...');
  console.log(`API Key present: ${!!process.env.OPENAI_API_KEY}`);
  console.log(`API Key length: ${(process.env.OPENAI_API_KEY || '').length}`);

  if (!process.env.OPENAI_API_KEY) {
    console.error('❌ OPENAI_API_KEY not found in environment');
    process.exit(1);
  }

  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  try {
    console.log('\nMaking test API call to OpenAI...');
    const startTime = Date.now();

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'user',
          content: 'Say "Hello, OpenAI API is working!" in one sentence',
        },
      ],
      max_tokens: 50,
    });

    const duration = Date.now() - startTime;
    console.log(`✅ API call successful (${duration}ms)`);
    console.log(`Response: ${response.choices[0].message.content}`);
    console.log(`\nTokens used:`);
    console.log(`  - Prompt tokens: ${response.usage?.prompt_tokens}`);
    console.log(`  - Completion tokens: ${response.usage?.completion_tokens}`);
    console.log(`  - Total tokens: ${response.usage?.total_tokens}`);
    console.log(`\n✅ Your OpenAI API key is working correctly!`);
    console.log('Check https://platform.openai.com/usage to see the usage.');
  } catch (error: any) {
    console.error('❌ Error calling OpenAI API:');
    console.error(`Status: ${error.status}`);
    console.error(`Message: ${error.message}`);

    if (error.status === 401) {
      console.error('\n⚠️  Authentication failed. Check your API key:');
      console.error(`   Key starts with: ${process.env.OPENAI_API_KEY?.substring(0, 20)}...`);
    } else if (error.status === 429) {
      console.error('\n⚠️  Rate limited. Try again in a moment.');
    }

    process.exit(1);
  }
}

testOpenAI();
