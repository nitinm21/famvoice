import { kv } from '@vercel/kv';
import { PushSubscriptionData } from './web-push-server';

export interface StoredSubscription {
  id: string;
  subscription: PushSubscriptionData;
  timezone: string;
  createdAt: string;
  updatedAt: string;
}

// In-memory fallback for local development when Vercel KV is not configured
const inMemoryStore = new Map<string, StoredSubscription>();

function isKVConfigured(): boolean {
  return !!(
    process.env.KV_REST_API_URL &&
    process.env.KV_REST_API_TOKEN
  );
}

function generateSubscriptionId(): string {
  return `sub_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

export async function saveSubscription(
  subscription: PushSubscriptionData,
  timezone: string
): Promise<string> {
  const id = generateSubscriptionId();
  const now = new Date().toISOString();

  const storedSubscription: StoredSubscription = {
    id,
    subscription,
    timezone,
    createdAt: now,
    updatedAt: now,
  };

  if (isKVConfigured()) {
    await kv.set(`subscription:${id}`, storedSubscription);
    // Also store a reverse lookup by endpoint for easy retrieval
    await kv.set(`endpoint:${subscription.endpoint}`, id);
  } else {
    // Use in-memory storage for local development
    inMemoryStore.set(id, storedSubscription);
    console.log('[DEV] Stored subscription in memory:', id);
  }

  return id;
}

export async function getSubscription(
  subscriptionId: string
): Promise<StoredSubscription | null> {
  if (isKVConfigured()) {
    return kv.get<StoredSubscription>(`subscription:${subscriptionId}`);
  } else {
    return inMemoryStore.get(subscriptionId) || null;
  }
}

export async function getSubscriptionByEndpoint(
  endpoint: string
): Promise<StoredSubscription | null> {
  if (isKVConfigured()) {
    const id = await kv.get<string>(`endpoint:${endpoint}`);
    if (id) {
      return kv.get<StoredSubscription>(`subscription:${id}`);
    }
    return null;
  } else {
    for (const sub of inMemoryStore.values()) {
      if (sub.subscription.endpoint === endpoint) {
        return sub;
      }
    }
    return null;
  }
}

export async function deleteSubscription(subscriptionId: string): Promise<void> {
  if (isKVConfigured()) {
    const subscription = await getSubscription(subscriptionId);
    if (subscription) {
      await kv.del(`subscription:${subscriptionId}`);
      await kv.del(`endpoint:${subscription.subscription.endpoint}`);
    }
  } else {
    inMemoryStore.delete(subscriptionId);
    console.log('[DEV] Deleted subscription from memory:', subscriptionId);
  }
}

export async function getAllSubscriptions(): Promise<StoredSubscription[]> {
  if (isKVConfigured()) {
    const keys = await kv.keys('subscription:*');
    const subscriptions: StoredSubscription[] = [];

    for (const key of keys) {
      const subscription = await kv.get<StoredSubscription>(key);
      if (subscription) {
        subscriptions.push(subscription);
      }
    }

    return subscriptions;
  } else {
    return Array.from(inMemoryStore.values());
  }
}

export async function updateSubscription(
  subscriptionId: string,
  updates: Partial<Omit<StoredSubscription, 'id' | 'createdAt'>>
): Promise<void> {
  const subscription = await getSubscription(subscriptionId);
  if (!subscription) {
    throw new Error('Subscription not found');
  }

  const updatedSubscription: StoredSubscription = {
    ...subscription,
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  if (isKVConfigured()) {
    await kv.set(`subscription:${subscriptionId}`, updatedSubscription);
  } else {
    inMemoryStore.set(subscriptionId, updatedSubscription);
  }
}
