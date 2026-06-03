import reminderService from '@/server/services/reminder-service';
import { notificationService } from '@/server/services/notification-service';
import { prisma } from '@/lib/prisma';

export async function startScheduler() {
  try {
    // Prevent multiple processes from starting schedulers simultaneously by
    // checking the JobLog for a recent start entry.
    const last = await prisma.jobLog.findFirst({ where: { name: 'scheduler-start' }, orderBy: { runAt: 'desc' } });
    const now = new Date();
    if (last) {
      const age = now.getTime() - new Date(last.runAt).getTime();
      // If a scheduler was started less than 30 seconds ago, skip starting here.
      if (age < 30_000) {
        console.log('Scheduler start skipped (recent start found)');
        return { skipped: true };
      }
    }

    await prisma.jobLog.create({ data: { name: 'scheduler-start', status: 'started', message: 'Starting scheduler' } });

    reminderService.scheduleDailyChecks();
    await notificationService.create('scheduler', 'Scheduler started');
    console.log('Scheduler started');
    return { started: true };
  } catch (err) {
    console.error('Scheduler failed to start', err);
    await prisma.jobLog.create({ data: { name: 'scheduler-start', status: 'failed', message: String(err) } }).catch(() => null);
    return { error: true };
  }
}

if (require.main === module) {
  // allow direct invocation
  void startScheduler();
}

export default startScheduler;
