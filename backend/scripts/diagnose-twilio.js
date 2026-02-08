require('dotenv').config();

const chalk = {
  red: (text) => `\x1b[31m${text}\x1b[0m`,
  green: (text) => `\x1b[32m${text}\x1b[0m`,
  yellow: (text) => `\x1b[33m${text}\x1b[0m`,
  blue: (text) => `\x1b[34m${text}\x1b[0m`,
};

async function diagnose() {
  console.log('\n' + chalk.blue('='.repeat(60)));
  console.log(chalk.blue('  TWILIO WHATSAPP DIAGNOSTIC'));
  console.log(chalk.blue('='.repeat(60) + '\n'));

  // Check environment variables
  console.log(chalk.blue('1. Environment Variables:'));
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const whatsappNumber = process.env.TWILIO_WHATSAPP_NUMBER;

  if (!accountSid) {
    console.log(chalk.red('  ❌ TWILIO_ACCOUNT_SID not set'));
  } else {
    console.log(chalk.green(`  ✓ TWILIO_ACCOUNT_SID: ${accountSid.substring(0, 4)}...${accountSid.substring(-4)}`));
    if (!accountSid.startsWith('AC')) {
      console.log(chalk.yellow('    ⚠️  Account SID should start with "AC"'));
    }
  }

  if (!authToken) {
    console.log(chalk.red('  ❌ TWILIO_AUTH_TOKEN not set'));
  } else {
    console.log(chalk.green(`  ✓ TWILIO_AUTH_TOKEN: ${authToken.substring(0, 4)}...${authToken.substring(-4)}`));
  }

  if (!whatsappNumber) {
    console.log(chalk.red('  ❌ TWILIO_WHATSAPP_NUMBER not set'));
  } else {
    console.log(chalk.green(`  ✓ TWILIO_WHATSAPP_NUMBER: ${whatsappNumber}`));

    // Analyze the number
    if (whatsappNumber.includes('14155238886')) {
      console.log(chalk.yellow('    → This is the SANDBOX number (+14155238886)'));
      console.log(chalk.yellow('    → Recipient numbers must explicitly join the sandbox'));
    } else if (whatsappNumber.includes('18888685078')) {
      console.log(chalk.green('    → This is a PRODUCTION WhatsApp Business number'));
      console.log(chalk.green('    → No sandbox requirement needed'));
    } else {
      console.log(chalk.yellow(`    → Custom number: ${whatsappNumber}`));
    }
  }

  console.log('\n' + chalk.blue('2. Twilio Client Connection:'));

  if (!accountSid || !authToken) {
    console.log(chalk.red('  ❌ Cannot test - credentials missing'));
  } else {
    try {
      const twilio = require('twilio');
      const client = twilio(accountSid, authToken);

      // Try to fetch account info
      const account = await client.api.accounts(accountSid).fetch();
      console.log(chalk.green('  ✓ Successfully connected to Twilio'));
      console.log(chalk.green(`  ✓ Account Status: ${account.status}`));
      console.log(chalk.green(`  ✓ Account Name: ${account.friendly_name}`));
    } catch (error) {
      console.log(chalk.red(`  ❌ Failed to connect: ${error.message}`));
      if (error.code === 20003) {
        console.log(chalk.yellow('    → Invalid credentials (error 20003)'));
      }
    }
  }

  console.log('\n' + chalk.blue('3. Recommended Next Steps:'));

  if (whatsappNumber?.includes('14155238886')) {
    console.log(chalk.yellow('  Using SANDBOX mode:'));
    console.log('    1. Go to https://console.twilio.com');
    console.log('    2. Navigate to: Messaging → Try it out → Send an SMS');
    console.log('    3. Find WhatsApp Sandbox and note the join code');
    console.log('    4. From your test phone, text: +14155238886');
    console.log('    5. Send: "join [your-code]"');
    console.log('    6. Wait for confirmation');
    console.log('    7. Try the webhook again');
  } else if (whatsappNumber?.includes('18888685078')) {
    console.log(chalk.green('  Using PRODUCTION WhatsApp Business number:'));
    console.log('    1. Verify the number is active in Twilio console');
    console.log('    2. Ensure recipient numbers are valid/registered');
    console.log('    3. Try the webhook with recipient number');
    console.log('    4. Check Twilio console logs for any errors');
  }

  console.log('\n' + chalk.blue('4. Testing Instructions:'));
  console.log('  Run this curl command to test the webhook:');
  console.log('');
  console.log(chalk.yellow('  curl -X POST http://localhost:3001/api/whatsapp/webhook \\'));
  console.log(chalk.yellow('    -H "Content-Type: application/x-www-form-urlencoded" \\'));
  console.log(chalk.yellow('    -d "From=whatsapp:%2B[YOUR_PHONE]&To=whatsapp:%2B14155238886&Body=Hi"'));
  console.log('');
  console.log('  Replace [YOUR_PHONE] with your phone number (e.g., 38649646292)');

  console.log('\n' + chalk.blue('='.repeat(60) + '\n'));
}

diagnose().catch(console.error);
