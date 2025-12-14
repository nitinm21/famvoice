import { NextRequest, NextResponse } from 'next/server';
import {
  saveSchedule,
  getScheduleBySubscriptionId,
  deleteSchedule,
} from '@/lib/schedule-storage';

// GET /api/schedule?subscriptionId=xxx
export async function GET(request: NextRequest) {
  try {
    const subscriptionId = request.nextUrl.searchParams.get('subscriptionId');

    if (!subscriptionId) {
      return NextResponse.json(
        { success: false, message: 'Missing subscriptionId' },
        { status: 400 }
      );
    }

    const schedule = await getScheduleBySubscriptionId(subscriptionId);

    return NextResponse.json({
      success: true,
      schedule,
    });
  } catch (error) {
    console.error('Get schedule error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to get schedule' },
      { status: 500 }
    );
  }
}

// POST /api/schedule - Create or update schedule
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subscriptionId, times, days, timezone, enabled } = body;

    if (!subscriptionId) {
      return NextResponse.json(
        { success: false, message: 'Missing subscriptionId' },
        { status: 400 }
      );
    }

    if (!Array.isArray(times)) {
      return NextResponse.json(
        { success: false, message: 'Times must be an array' },
        { status: 400 }
      );
    }

    if (!Array.isArray(days)) {
      return NextResponse.json(
        { success: false, message: 'Days must be an array' },
        { status: 400 }
      );
    }

    // Validate times format (HH:MM)
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    for (const time of times) {
      if (!timeRegex.test(time)) {
        return NextResponse.json(
          { success: false, message: `Invalid time format: ${time}` },
          { status: 400 }
        );
      }
    }

    // Validate days (0-6)
    for (const day of days) {
      if (typeof day !== 'number' || day < 0 || day > 6) {
        return NextResponse.json(
          { success: false, message: `Invalid day: ${day}` },
          { status: 400 }
        );
      }
    }

    // Limit to 5 times max
    if (times.length > 5) {
      return NextResponse.json(
        { success: false, message: 'Maximum 5 notification times allowed' },
        { status: 400 }
      );
    }

    const schedule = await saveSchedule(subscriptionId, {
      times,
      days,
      timezone: timezone || 'UTC',
      enabled: enabled !== false,
    });

    return NextResponse.json({
      success: true,
      schedule,
    });
  } catch (error) {
    console.error('Save schedule error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to save schedule' },
      { status: 500 }
    );
  }
}

// DELETE /api/schedule?subscriptionId=xxx
export async function DELETE(request: NextRequest) {
  try {
    const subscriptionId = request.nextUrl.searchParams.get('subscriptionId');

    if (!subscriptionId) {
      return NextResponse.json(
        { success: false, message: 'Missing subscriptionId' },
        { status: 400 }
      );
    }

    await deleteSchedule(subscriptionId);

    return NextResponse.json({
      success: true,
      message: 'Schedule deleted',
    });
  } catch (error) {
    console.error('Delete schedule error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete schedule' },
      { status: 500 }
    );
  }
}
