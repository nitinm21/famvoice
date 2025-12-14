import { Schedule } from './schedule-storage';

/**
 * Get current time in a specific timezone
 */
export function getCurrentTimeInTimezone(timezone: string): Date {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value || '0';

  return new Date(
    parseInt(get('year')),
    parseInt(get('month')) - 1,
    parseInt(get('day')),
    parseInt(get('hour')),
    parseInt(get('minute')),
    parseInt(get('second'))
  );
}

/**
 * Check if current time matches any scheduled time (within 1 minute precision)
 */
export function shouldTriggerNotification(schedule: Schedule): boolean {
  if (!schedule.enabled || schedule.times.length === 0) {
    return false;
  }

  const now = getCurrentTimeInTimezone(schedule.timezone);
  const currentDay = now.getDay(); // 0=Sun, 1=Mon, ...
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  const currentTimeStr = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;

  // Check if today is a scheduled day (empty days array means every day)
  if (schedule.days.length > 0 && !schedule.days.includes(currentDay)) {
    return false;
  }

  // Check if current time matches any scheduled time
  return schedule.times.includes(currentTimeStr);
}

/**
 * Get the next scheduled notification time
 */
export function getNextNotificationTime(schedule: Schedule): Date | null {
  if (!schedule.enabled || schedule.times.length === 0) {
    return null;
  }

  const now = getCurrentTimeInTimezone(schedule.timezone);
  const currentDay = now.getDay();
  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();

  // Sort times
  const sortedTimes = [...schedule.times].sort();

  // Check for a time later today
  for (const timeStr of sortedTimes) {
    const [hour, minute] = timeStr.split(':').map(Number);
    if (
      hour > currentHour ||
      (hour === currentHour && minute > currentMinute)
    ) {
      // Check if today is a valid day
      if (schedule.days.length === 0 || schedule.days.includes(currentDay)) {
        const nextTime = new Date(now);
        nextTime.setHours(hour, minute, 0, 0);
        return nextTime;
      }
    }
  }

  // Find the next valid day
  for (let daysAhead = 1; daysAhead <= 7; daysAhead++) {
    const futureDay = (currentDay + daysAhead) % 7;

    if (schedule.days.length === 0 || schedule.days.includes(futureDay)) {
      const [hour, minute] = sortedTimes[0].split(':').map(Number);
      const nextTime = new Date(now);
      nextTime.setDate(nextTime.getDate() + daysAhead);
      nextTime.setHours(hour, minute, 0, 0);
      return nextTime;
    }
  }

  return null;
}

/**
 * Format a date for display
 */
export function formatNextNotification(date: Date | null, timezone: string): string {
  if (!date) {
    return 'No upcoming notifications';
  }

  const now = getCurrentTimeInTimezone(timezone);
  const diffMs = date.getTime() - now.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  const timeStr = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  if (diffMins < 60) {
    return `In ${diffMins} minute${diffMins !== 1 ? 's' : ''} (${timeStr})`;
  }

  if (diffHours < 24 && date.getDate() === now.getDate()) {
    return `Today at ${timeStr}`;
  }

  if (diffDays === 0 || (diffDays === 1 && date.getDate() === now.getDate() + 1)) {
    return `Tomorrow at ${timeStr}`;
  }

  const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
  return `${dayName} at ${timeStr}`;
}

/**
 * Format schedule times for display
 */
export function formatScheduleSummary(schedule: Schedule): string {
  if (!schedule.enabled) {
    return 'Paused';
  }

  if (schedule.times.length === 0) {
    return 'No times set';
  }

  const timeStrs = schedule.times
    .map((t) => {
      const [h, m] = t.split(':').map(Number);
      const date = new Date();
      date.setHours(h, m);
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    })
    .join(', ');

  if (schedule.days.length === 0) {
    return `Daily at ${timeStrs}`;
  }

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const dayStrs = schedule.days.map((d) => dayNames[d]).join(', ');

  return `${dayStrs} at ${timeStrs}`;
}

/**
 * Get common timezone options
 */
export function getTimezoneOptions(): { value: string; label: string }[] {
  const timezones = [
    { value: 'America/New_York', label: 'Eastern Time (ET)' },
    { value: 'America/Chicago', label: 'Central Time (CT)' },
    { value: 'America/Denver', label: 'Mountain Time (MT)' },
    { value: 'America/Los_Angeles', label: 'Pacific Time (PT)' },
    { value: 'America/Anchorage', label: 'Alaska Time (AKT)' },
    { value: 'Pacific/Honolulu', label: 'Hawaii Time (HT)' },
    { value: 'Europe/London', label: 'London (GMT/BST)' },
    { value: 'Europe/Paris', label: 'Paris (CET/CEST)' },
    { value: 'Europe/Berlin', label: 'Berlin (CET/CEST)' },
    { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
    { value: 'Asia/Shanghai', label: 'Shanghai (CST)' },
    { value: 'Asia/Kolkata', label: 'India (IST)' },
    { value: 'Asia/Dubai', label: 'Dubai (GST)' },
    { value: 'Australia/Sydney', label: 'Sydney (AEST/AEDT)' },
    { value: 'Pacific/Auckland', label: 'Auckland (NZST/NZDT)' },
  ];

  // Try to detect user's timezone and add it if not in list
  try {
    const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (!timezones.find((t) => t.value === userTz)) {
      timezones.unshift({
        value: userTz,
        label: `${userTz} (Your timezone)`,
      });
    }
  } catch {
    // Ignore
  }

  return timezones;
}

/**
 * Convert 24h time string to 12h format
 */
export function formatTime12h(time24: string): string {
  const [h, m] = time24.split(':').map(Number);
  const date = new Date();
  date.setHours(h, m);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Get day name
 */
export function getDayName(day: number, short = true): string {
  const days = short
    ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[day];
}
