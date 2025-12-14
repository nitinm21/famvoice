'use client';

import { useState, useEffect, useCallback } from 'react';
import { Schedule } from '@/lib/schedule-storage';
import { getStoredSubscriptionId } from '@/lib/push-subscription';

export interface UseScheduleReturn {
  schedule: Schedule | null;
  isLoading: boolean;
  error: string | null;
  saveSchedule: (data: {
    times: string[];
    days: number[];
    timezone: string;
    enabled: boolean;
  }) => Promise<void>;
  toggleEnabled: () => Promise<void>;
  deleteSchedule: () => Promise<void>;
  refreshSchedule: () => Promise<void>;
}

export function useSchedule(): UseScheduleReturn {
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const subscriptionId = getStoredSubscriptionId();

  const fetchSchedule = useCallback(async () => {
    if (!subscriptionId) {
      setSchedule(null);
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(`/api/schedule?subscriptionId=${subscriptionId}`);
      const data = await response.json();

      if (data.success) {
        setSchedule(data.schedule);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to load schedule');
      console.error('Load schedule error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [subscriptionId]);

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  const saveSchedule = useCallback(
    async (data: {
      times: string[];
      days: number[];
      timezone: string;
      enabled: boolean;
    }) => {
      if (!subscriptionId) {
        throw new Error('Not subscribed to notifications');
      }

      setError(null);

      try {
        const response = await fetch('/api/schedule', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subscriptionId,
            ...data,
          }),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Failed to save schedule');
        }

        setSchedule(result.schedule);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to save schedule';
        setError(message);
        throw err;
      }
    },
    [subscriptionId]
  );

  const toggleEnabled = useCallback(async () => {
    if (!schedule || !subscriptionId) return;

    try {
      const response = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscriptionId,
          times: schedule.times,
          days: schedule.days,
          timezone: schedule.timezone,
          enabled: !schedule.enabled,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to update schedule');
      }

      setSchedule(result.schedule);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update schedule';
      setError(message);
      throw err;
    }
  }, [schedule, subscriptionId]);

  const deleteSchedule = useCallback(async () => {
    if (!subscriptionId) return;

    try {
      const response = await fetch(`/api/schedule?subscriptionId=${subscriptionId}`, {
        method: 'DELETE',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to delete schedule');
      }

      setSchedule(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete schedule';
      setError(message);
      throw err;
    }
  }, [subscriptionId]);

  const refreshSchedule = useCallback(async () => {
    setIsLoading(true);
    await fetchSchedule();
  }, [fetchSchedule]);

  return {
    schedule,
    isLoading,
    error,
    saveSchedule,
    toggleEnabled,
    deleteSchedule,
    refreshSchedule,
  };
}
