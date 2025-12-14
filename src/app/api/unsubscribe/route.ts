import { NextRequest, NextResponse } from 'next/server';
import { deleteSubscription, getSubscription } from '@/lib/subscription-storage';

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

    // Check if subscription exists
    const subscription = await getSubscription(subscriptionId);
    if (!subscription) {
      return NextResponse.json(
        { success: false, message: 'Subscription not found' },
        { status: 404 }
      );
    }

    // Delete the subscription
    await deleteSubscription(subscriptionId);

    return NextResponse.json({
      success: true,
      message: 'Unsubscribed successfully',
    });
  } catch (error) {
    console.error('Unsubscribe error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to unsubscribe' },
      { status: 500 }
    );
  }
}
