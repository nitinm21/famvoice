import { kv } from '@vercel/kv';

export interface Schedule {
  id: string;
  subscriptionId: string;
  enabled: boolean;
  timezone: string;
  times: string[]; // Array of times in 24h format: ["09:00", "18:00"]
  days: number[]; // Days of week: 0=Sun, 1=Mon, ... 6=Sat. Empty = every day
  createdAt: string;
  updatedAt: string;
}

// In-memory fallback for local development
const inMemorySchedules = new Map<string, Schedule>();

function isKVConfigured(): boolean {
  return !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

export async function saveSchedule(
  subscriptionId: string,
  data: {
    times: string[];
    days: number[];
    timezone: string;
    enabled: boolean;
  }
): Promise<Schedule> {
  const now = new Date().toISOString();
  const existing = await getScheduleBySubscriptionId(subscriptionId);

  const schedule: Schedule = {
    id: existing?.id || `sched_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
    subscriptionId,
    enabled: data.enabled,
    timezone: data.timezone,
    times: data.times,
    days: data.days,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };

  if (isKVConfigured()) {
    await kv.set(`schedule:${subscriptionId}`, schedule);
  } else {
    inMemorySchedules.set(subscriptionId, schedule);
    console.log('[DEV] Saved schedule in memory:', schedule);
  }

  return schedule;
}

export async function getScheduleBySubscriptionId(
  subscriptionId: string
): Promise<Schedule | null> {
  if (isKVConfigured()) {
    return kv.get<Schedule>(`schedule:${subscriptionId}`);
  } else {
    return inMemorySchedules.get(subscriptionId) || null;
  }
}

export async function deleteSchedule(subscriptionId: string): Promise<void> {
  if (isKVConfigured()) {
    await kv.del(`schedule:${subscriptionId}`);
  } else {
    inMemorySchedules.delete(subscriptionId);
    console.log('[DEV] Deleted schedule from memory:', subscriptionId);
  }
}

export async function getAllSchedules(): Promise<Schedule[]> {
  if (isKVConfigured()) {
    const keys = await kv.keys('schedule:*');
    const schedules: Schedule[] = [];

    for (const key of keys) {
      const schedule = await kv.get<Schedule>(key);
      if (schedule) {
        schedules.push(schedule);
      }
    }

    return schedules;
  } else {
    return Array.from(inMemorySchedules.values());
  }
}

export async function getEnabledSchedules(): Promise<Schedule[]> {
  const all = await getAllSchedules();
  return all.filter((s) => s.enabled);
}

// Store last sent timestamp to prevent duplicate notifications
export async function getLastSent(subscriptionId: string): Promise<string | null> {
  if (isKVConfigured()) {
    return kv.get<string>(`last-sent:${subscriptionId}`);
  }
  return null;
}

export async function setLastSent(subscriptionId: string, timestamp: string): Promise<void> {
  if (isKVConfigured()) {
    // Expire after 2 minutes to save space
    await kv.set(`last-sent:${subscriptionId}`, timestamp, { ex: 120 });
  }
}
