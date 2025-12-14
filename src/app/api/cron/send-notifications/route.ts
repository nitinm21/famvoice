import { NextRequest, NextResponse } from 'next/server';
import { getEnabledSchedules, getLastSent, setLastSent } from '@/lib/schedule-storage';
import { getSubscription } from '@/lib/subscription-storage';
import { sendPushNotification } from '@/lib/web-push-server';
import { shouldTriggerNotification } from '@/lib/time-utils';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  try {
    // Verify cron secret in production
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      // In development, allow requests without auth
      if (process.env.NODE_ENV === 'production') {
        return NextResponse.json(
          { success: false, message: 'Unauthorized' },
          { status: 401 }
        );
      }
    }

    const now = new Date();
    const currentMinute = `${now.getUTCFullYear()}-${now.getUTCMonth()}-${now.getUTCDate()}-${now.getUTCHours()}-${now.getUTCMinutes()}`;

    console.log(`[Cron] Running at ${now.toISOString()}`);

    // Get all enabled schedules
    const schedules = await getEnabledSchedules();
    console.log(`[Cron] Found ${schedules.length} enabled schedules`);

    let sent = 0;
    let skipped = 0;
    const errors: string[] = [];

    for (const schedule of schedules) {
      try {
        // Check if this schedule should trigger now
        if (!shouldTriggerNotification(schedule)) {
          continue;
        }

        console.log(`[Cron] Schedule ${schedule.id} matched for ${schedule.subscriptionId}`);

        // Check for duplicate (already sent this minute)
        const lastSent = await getLastSent(schedule.subscriptionId);
        if (lastSent === currentMinute) {
          console.log(`[Cron] Skipping ${schedule.subscriptionId} - already sent this minute`);
          skipped++;
          continue;
        }

        // Get the subscription
        const subscription = await getSubscription(schedule.subscriptionId);
        if (!subscription) {
          console.log(`[Cron] Subscription not found: ${schedule.subscriptionId}`);
          errors.push(`Subscription not found: ${schedule.subscriptionId}`);
          continue;
        }

        // Send the notification
        await sendPushNotification(subscription.subscription, {
          title: 'HomeVoice',
          body: 'You have a message from home',
          data: {
            url: '/?play=true',
            timestamp: Date.now(),
          },
        });

        // Mark as sent
        await setLastSent(schedule.subscriptionId, currentMinute);
        sent++;
        console.log(`[Cron] Sent notification to ${schedule.subscriptionId}`);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        console.error(`[Cron] Error processing schedule ${schedule.id}:`, message);
        errors.push(`${schedule.id}: ${message}`);
      }
    }

    console.log(`[Cron] Complete: ${sent} sent, ${skipped} skipped, ${errors.length} errors`);

    return NextResponse.json({
      success: true,
      timestamp: now.toISOString(),
      processed: schedules.length,
      sent,
      skipped,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    console.error('[Cron] Fatal error:', error);
    return NextResponse.json(
      { success: false, message: 'Cron job failed' },
      { status: 500 }
    );
  }
}

// Also support POST for manual testing
export async function POST(request: NextRequest) {
  return GET(request);
}
