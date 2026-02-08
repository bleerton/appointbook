import { app } from './app.js';
import { config } from './config/index.js';
import { scheduleConversationCleanup } from './jobs/conversation-cleanup.js';
import { scheduleAppointmentReminders } from './jobs/appointment-reminders.js';
import { scheduleNoShowMarker } from './jobs/no-show-marker.js';

const start = async () => {
  try {
    app.listen(config.port, () => {
      console.log(`Server running on http://localhost:${config.port}`);
      console.log(`Health check: http://localhost:${config.port}/health`);

      // Schedule background jobs
      scheduleConversationCleanup();
      scheduleAppointmentReminders();
      scheduleNoShowMarker();
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

start();
