import { NextRequest, NextResponse } from 'next/server';
import {
  saveSubscription,
  getSubscriptionByEndpoint,
} from '@/lib/subscription-storage';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subscription, timezone } = body;

    // Validate subscription data
    if (!subscription || !subscription.endpoint || !subscription.keys) {
      return NextResponse.json(
        { success: false, message: 'Invalid subscription data' },
        { status: 400 }
      );
    }

    if (!subscription.keys.p256dh || !subscription.keys.auth) {
      return NextResponse.json(
        { success: false, message: 'Missing subscription keys' },
        { status: 400 }
      );
    }

    // Check if this endpoint is already subscribed
    const existing = await getSubscriptionByEndpoint(subscription.endpoint);
    if (existing) {
      return NextResponse.json({
        success: true,
        subscriptionId: existing.id,
        message: 'Already subscribed',
      });
    }

    // Save the subscription
    const subscriptionId = await saveSubscription(
      {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.keys.p256dh,
          auth: subscription.keys.auth,
        },
      },
      timezone || 'UTC'
    );

    return NextResponse.json({
      success: true,
      subscriptionId,
    });
  } catch (error) {
    console.error('Subscribe error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to save subscription' },
      { status: 500 }
    );
  }
}
