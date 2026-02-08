#!/usr/bin/env npx tsx

/**
 * Verification script to check WhatsApp integration setup
 * Usage: npx tsx scripts/verify-whatsapp-setup.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface CheckResult {
  name: string;
  status: 'OK' | 'WARN' | 'ERROR';
  message: string;
}

const results: CheckResult[] = [];

async function checkEnvironmentVariables(): Promise<void> {
  console.log('\n📋 Checking environment variables...\n');

  const required = [
    'TWILIO_ACCOUNT_SID',
    'TWILIO_AUTH_TOKEN',
    'TWILIO_WHATSAPP_NUMBER',
    'OPENAI_API_KEY',
    'OPENAI_MODEL'
  ];

  for (const envVar of required) {
    if (process.env[envVar]) {
      results.push({
        name: envVar,
        status: 'OK',
        message: `Set (${process.env[envVar]?.substring(0, 20)}...)`
      });
    } else {
      results.push({
        name: envVar,
        status: 'ERROR',
        message: 'Not set'
      });
    }
  }

  // Check database
  if (process.env.DATABASE_URL) {
    results.push({
      name: 'DATABASE_URL',
      status: 'OK',
      message: 'Set'
    });
  } else {
    results.push({
      name: 'DATABASE_URL',
      status: 'ERROR',
      message: 'Not set'
    });
  }
}

async function checkDatabase(): Promise<void> {
  console.log('\n🗄️  Checking database tables...\n');

  try {
    // Check if WhatsAppBusinessPhone table exists
    const businessPhones = await prisma.whatsAppBusinessPhone.count();
    results.push({
      name: 'WhatsAppBusinessPhone table',
      status: 'OK',
      message: `Table exists (${businessPhones} records)`
    });
  } catch (error: any) {
    results.push({
      name: 'WhatsAppBusinessPhone table',
      status: 'ERROR',
      message: error.message || 'Table does not exist'
    });
  }

  try {
    // Check if WhatsAppConversation table exists
    const conversations = await prisma.whatsAppConversation.count();
    results.push({
      name: 'WhatsAppConversation table',
      status: 'OK',
      message: `Table exists (${conversations} conversations)`
    });
  } catch (error: any) {
    results.push({
      name: 'WhatsAppConversation table',
      status: 'ERROR',
      message: error.message || 'Table does not exist'
    });
  }

  try {
    // Check if WhatsAppMessage table exists
    const messages = await prisma.whatsAppMessage.count();
    results.push({
      name: 'WhatsAppMessage table',
      status: 'OK',
      message: `Table exists (${messages} messages)`
    });
  } catch (error: any) {
    results.push({
      name: 'WhatsAppMessage table',
      status: 'ERROR',
      message: error.message || 'Table does not exist'
    });
  }

  // Check if Business has WhatsApp relations
  try {
    const business = await prisma.business.findFirst({
      include: { whatsappPhone: true }
    });
    if (business) {
      results.push({
        name: 'Business WhatsApp relations',
        status: 'OK',
        message: `Relations properly set up`
      });
    }
  } catch (error: any) {
    results.push({
      name: 'Business WhatsApp relations',
      status: 'WARN',
      message: 'Could not verify relations'
    });
  }
}

async function checkDependencies(): Promise<void> {
  console.log('\n📦 Checking dependencies...\n');

  const deps = [
    { name: 'twilio', package: 'twilio' },
    { name: 'openai', package: 'openai' },
    { name: 'chrono-node', package: 'chrono-node' }
  ];

  for (const dep of deps) {
    try {
      require(dep.package);
      results.push({
        name: dep.name,
        status: 'OK',
        message: 'Installed'
      });
    } catch {
      results.push({
        name: dep.name,
        status: 'ERROR',
        message: 'Not installed. Run: npm install'
      });
    }
  }
}

async function checkFiles(): Promise<void> {
  console.log('\n📄 Checking required files...\n');

  const fs = await import('fs');
  const path = await import('path');

  const files = [
    'src/services/twilio.service.ts',
    'src/services/openai.service.ts',
    'src/services/conversation.service.ts',
    'src/controllers/whatsapp.controller.ts',
    'src/routes/whatsapp.routes.ts',
    'src/utils/date-parser.ts',
    'src/jobs/conversation-cleanup.ts'
  ];

  for (const file of files) {
    const filePath = path.join(__dirname, '..', file);
    if (fs.existsSync(filePath)) {
      results.push({
        name: file,
        status: 'OK',
        message: 'Exists'
      });
    } else {
      results.push({
        name: file,
        status: 'ERROR',
        message: 'Missing'
      });
    }
  }
}

function printResults(): void {
  console.log('\n' + '='.repeat(80));
  console.log('WHATSAPP INTEGRATION VERIFICATION REPORT');
  console.log('='.repeat(80) + '\n');

  const grouped = {
    OK: results.filter(r => r.status === 'OK'),
    WARN: results.filter(r => r.status === 'WARN'),
    ERROR: results.filter(r => r.status === 'ERROR')
  };

  // Print OK results
  if (grouped.OK.length > 0) {
    console.log('✅ PASSING CHECKS (' + grouped.OK.length + ')\n');
    for (const result of grouped.OK) {
      console.log(`  ✓ ${result.name}`);
      console.log(`    ${result.message}\n`);
    }
  }

  // Print warnings
  if (grouped.WARN.length > 0) {
    console.log('\n⚠️  WARNINGS (' + grouped.WARN.length + ')\n');
    for (const result of grouped.WARN) {
      console.log(`  ⚠ ${result.name}`);
      console.log(`    ${result.message}\n`);
    }
  }

  // Print errors
  if (grouped.ERROR.length > 0) {
    console.log('\n❌ FAILING CHECKS (' + grouped.ERROR.length + ')\n');
    for (const result of grouped.ERROR) {
      console.log(`  ✗ ${result.name}`);
      console.log(`    ${result.message}\n`);
    }
  }

  // Summary
  console.log('='.repeat(80));
  const total = results.length;
  const passing = grouped.OK.length;
  const percentage = Math.round((passing / total) * 100);

  if (grouped.ERROR.length === 0 && grouped.WARN.length === 0) {
    console.log(`\n✅ ALL CHECKS PASSED (${passing}/${total})`);
    console.log('\nYour WhatsApp integration is ready! 🚀\n');
  } else {
    console.log(`\n⚠️  SETUP INCOMPLETE (${passing}/${total} - ${percentage}% ready)\n`);
    console.log('Please fix the errors above before deploying.\n');

    if (grouped.ERROR.length > 0) {
      console.log('Quick fixes:');
      console.log('  1. Check environment variables: cp .env.example .env');
      console.log('  2. Install dependencies: npm install');
      console.log('  3. Run migration: npx prisma migrate dev');
      console.log('  4. Verify all required files exist\n');
    }
  }

  console.log('='.repeat(80) + '\n');
}

async function main(): Promise<void> {
  console.log('\n🔍 WhatsApp Integration Setup Verification\n');

  try {
    await checkEnvironmentVariables();
    await checkDependencies();
    await checkFiles();
    await checkDatabase();
    printResults();
  } catch (error) {
    console.error('Error during verification:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
