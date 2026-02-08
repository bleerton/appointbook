import { PrismaClient } from '@prisma/client';
import * as slotService from '../src/services/slot.service.js';

const prisma = new PrismaClient();

async function testSlots() {
  try {
    console.log('\n' + '='.repeat(70));
    console.log('SLOT SERVICE TEST');
    console.log('='.repeat(70));

    // Get test business
    const business = await prisma.business.findFirst({
      where: { name: 'Test Clinic' }
    });

    if (!business) {
      console.log('❌ Test Clinic not found');
      return;
    }

    console.log(`\n✓ Found business: ${business.name}`);

    // Get services
    const services = await prisma.service.findMany({
      where: { businessId: business.id, active: true }
    });

    console.log(`✓ Services: ${services.map(s => s.name).join(', ')}`);

    // Get work periods
    const workPeriods = await prisma.workPeriod.findMany({
      where: { businessId: business.id, isActive: true }
    });

    console.log(`✓ Work periods: ${workPeriods.length} days configured`);
    for (const wp of workPeriods) {
      console.log(`  - Day ${wp.dayOfWeek}: ${wp.startTime} - ${wp.endTime}`);
    }

    // Test slot generation for next Monday (Feb 2, 2026)
    console.log('\n' + '-'.repeat(70));
    console.log('Testing slot generation for Feb 2, 2026 (Monday):');
    console.log('-'.repeat(70));

    const slots = await slotService.getAvailableSlots(
      {
        date: '2026-02-02',
        serviceId: services[0]?.id,
        days: 1
      },
      business.id
    );

    if (slots.length === 0) {
      console.log('❌ No slots returned!');
    } else {
      for (const daySlots of slots) {
        console.log(`\nDate: ${daySlots.date}`);
        console.log(`Available times: ${daySlots.slots?.filter((s: any) => s.available).map((s: any) => s.time).join(', ') || 'NONE'}`);
        console.log(`Total slots: ${daySlots.slots?.length || 0}`);
        if (!daySlots.slots || daySlots.slots.length === 0) {
          console.log('⚠️  No slots generated for this date!');
        }
      }
    }

    // Also test for a few days ahead
    console.log('\n' + '-'.repeat(70));
    console.log('Testing slot generation for next 5 days:');
    console.log('-'.repeat(70));

    const slotsMultiple = await slotService.getAvailableSlots(
      {
        date: '2026-02-02',
        serviceId: services[0]?.id,
        days: 5
      },
      business.id
    );

    console.log(`\nReturned ${slotsMultiple.length} days with slots`);
    for (const daySlots of slotsMultiple) {
      const availableCount = daySlots.slots?.filter((s: any) => s.available).length || 0;
      console.log(`  ${daySlots.date}: ${availableCount} available slots`);
    }

    console.log('\n' + '='.repeat(70) + '\n');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testSlots();
