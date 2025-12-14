import { NextRequest, NextResponse } from 'next/server';
import { getSubscription } from '@/lib/subscription-storage';
import { sendPushNotification } from '@/lib/web-push-server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subscriptionId } = body;

    if (!subscriptionId) {
      return NextResponse.json(
        { success: false, message: 'Missing subscriptionId' },
        { status: 400 }
      );
    }

    // Get the subscription
    const storedSubscription = await getSubscription(subscriptionId);
    if (!storedSubscription) {
      return NextResponse.json(
        { success: false, message: 'Subscription not found' },
        { status: 404 }
      );
    }

    // Send test notification
    await sendPushNotification(storedSubscription.subscription, {
      title: 'HomeVoice',
      body: 'Test notification - Your setup is working!',
      data: {
        url: '/?play=true',
        timestamp: Date.now(),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Test notification sent',
    });
  } catch (error) {
    console.error('Test notification error:', error);

    // Handle specific web-push errors
    if (error instanceof Error) {
      if (error.message.includes('expired') || error.message.includes('410')) {
        return NextResponse.json(
          { success: false, message: 'Subscription has expired. Please re-enable notifications.' },
          { status: 410 }
        );
      }
    }

    return NextResponse.json(
      { success: false, message: 'Failed to send test notification' },
      { status: 500 }
    );
  }
}
