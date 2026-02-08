import { prisma } from '../lib/prisma.js';

/**
 * Mark confirmed appointments as NO_SHOW if their time has passed
 * - Past dates: all confirmed appointments
 * - Today: confirmed appointments where endTime < current time
 */
export async function runNoShowMarker() {
  try {
    console.log('[NoShow] Running no-show marker job...');

    const now = new Date();
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);

    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    // Mark past-date confirmed appointments as NO_SHOW
    const pastResult = await prisma.appointment.updateMany({
      where: {
        status: 'CONFIRMED',
        date: { lt: today },
      },
      data: { status: 'NO_SHOW' },
    });

    // Mark today's confirmed appointments where endTime has passed
    const todayResult = await prisma.appointment.updateMany({
      where: {
        status: 'CONFIRMED',
        date: today,
        endTime: { lt: currentTime },
      },
      data: { status: 'NO_SHOW' },
    });

    const totalMarked = pastResult.count + todayResult.count;

    console.log(
      `[NoShow] Marked ${totalMarked} appointments as NO_SHOW (${pastResult.count} past, ${todayResult.count} today).`
    );

    return { totalMarked, past: pastResult.count, today: todayResult.count };
  } catch (error) {
    console.error('[NoShow] Error during no-show marking:', error);
    throw error;
  }
}

/**
 * Schedule no-show marker to run every 30 minutes
 */
export function scheduleNoShowMarker() {
  try {
    const cron = require('node-cron');

    cron.schedule('*/30 * * * *', async () => {
      await runNoShowMarker();
    });

    console.log('[NoShow] No-show marker job scheduled (every 30 minutes)');
  } catch (error) {
    console.warn('[NoShow] node-cron not available, skipping scheduled no-show marking');
  }
}
