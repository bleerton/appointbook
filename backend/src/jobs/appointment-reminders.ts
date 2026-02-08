import { prisma } from '../lib/prisma.js';
import { sendWhatsAppMessage } from '../services/twilio.service.js';

/**
 * Send reminders for tomorrow's confirmed appointments
 * Only sends to businesses with active WhatsApp config
 */
export async function runAppointmentReminders() {
  try {
    console.log('[Reminders] Running appointment reminders job...');

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const endOfTomorrow = new Date(tomorrow);
    endOfTomorrow.setHours(23, 59, 59, 999);

    // Find confirmed appointments for tomorrow that haven't been reminded
    const appointments = await prisma.appointment.findMany({
      where: {
        date: {
          gte: tomorrow,
          lte: endOfTomorrow,
        },
        status: 'CONFIRMED',
        reminderSent: false,
      },
      include: {
        client: true,
        service: true,
        business: {
          include: {
            whatsappPhone: true,
          },
        },
      },
    });

    let sentCount = 0;

    for (const appointment of appointments) {
      try {
        // Only send if business has active WhatsApp config
        if (!appointment.business.whatsappPhone?.isActive) {
          continue;
        }

        const message =
          `Reminder: You have an appointment tomorrow at ${appointment.startTime} ` +
          `for ${appointment.service.name} at ${appointment.business.name}. ` +
          `Please arrive on time.`;

        await sendWhatsAppMessage(
          appointment.client.phone,
          message,
          appointment.business.whatsappPhone.phoneNumber
        );

        await prisma.appointment.update({
          where: { id: appointment.id },
          data: { reminderSent: true },
        });

        sentCount++;
      } catch (error) {
        console.error(
          `[Reminders] Failed to send reminder for appointment ${appointment.id}:`,
          error
        );
        // Continue with next appointment
      }
    }

    console.log(
      `[Reminders] Sent ${sentCount} reminders out of ${appointments.length} appointments.`
    );

    return { sent: sentCount, total: appointments.length };
  } catch (error) {
    console.error('[Reminders] Error during appointment reminders:', error);
    throw error;
  }
}

/**
 * Schedule appointment reminders to run every hour
 */
export function scheduleAppointmentReminders() {
  try {
    const cron = require('node-cron');

    cron.schedule('0 * * * *', async () => {
      await runAppointmentReminders();
    });

    console.log('[Reminders] Appointment reminders job scheduled (every hour)');
  } catch (error) {
    console.warn('[Reminders] node-cron not available, skipping scheduled reminders');
  }
}
