'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  isPushSupported,
  getNotificationPermission,
  registerServiceWorker,
  requestNotificationPermission,
  subscribeToPush,
  unsubscribeFromPush,
  getCurrentSubscription,
  getStoredSubscriptionId,
  setStoredSubscriptionId,
  clearStoredSubscriptionId,
  subscribeToBackend,
  unsubscribeFromBackend,
  sendTestNotification,
} from '@/lib/push-subscription';

export type NotificationState =
  | 'unsupported'
  | 'loading'
  | 'prompt'
  | 'denied'
  | 'subscribed'
  | 'error';

export interface UseNotificationsReturn {
  state: NotificationState;
  subscriptionId: string | null;
  isLoading: boolean;
  error: string | null;
  enableNotifications: () => Promise<void>;
  disableNotifications: () => Promise<void>;
  sendTest: () => Promise<void>;
  clearError: () => void;
}

export function useNotifications(): UseNotificationsReturn {
  const [state, setState] = useState<NotificationState>('loading');
  const [subscriptionId, setSubscriptionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize notification state
  useEffect(() => {
    async function init() {
      // Check if push is supported
      if (!isPushSupported()) {
        setState('unsupported');
        return;
      }

      // Register service worker
      try {
        await registerServiceWorker();
      } catch (err) {
        console.error('Failed to register service worker:', err);
        setState('error');
        setError('Failed to initialize notifications');
        return;
      }

      // Check current permission state
      const permission = getNotificationPermission();

      if (permission === 'denied') {
        setState('denied');
        return;
      }

      // Check if already subscribed
      const existingSubscription = await getCurrentSubscription();
      const storedId = getStoredSubscriptionId();

      if (existingSubscription && storedId) {
        setSubscriptionId(storedId);
        setState('subscribed');
      } else if (existingSubscription && !storedId) {
        // Has browser subscription but no stored ID - need to re-subscribe to backend
        setState('prompt');
      } else {
        setState('prompt');
      }
    }

    init();
  }, []);

  const enableNotifications = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Request permission if needed
      const permission = await requestNotificationPermission();

      if (permission === 'denied') {
        setState('denied');
        setError('Notification permission was denied');
        return;
      }

      if (permission !== 'granted') {
        setError('Notification permission not granted');
        return;
      }

      // Subscribe to push
      const subscription = await subscribeToPush();

      // Send subscription to backend
      const { subscriptionId: newId } = await subscribeToBackend(subscription);

      // Store the subscription ID
      setStoredSubscriptionId(newId);
      setSubscriptionId(newId);
      setState('subscribed');
    } catch (err) {
      console.error('Failed to enable notifications:', err);
      setError(err instanceof Error ? err.message : 'Failed to enable notifications');
      setState('error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const disableNotifications = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Unsubscribe from backend
      if (subscriptionId) {
        await unsubscribeFromBackend(subscriptionId);
      }

      // Unsubscribe from push
      await unsubscribeFromPush();

      // Clear local state
      clearStoredSubscriptionId();
      setSubscriptionId(null);
      setState('prompt');
    } catch (err) {
      console.error('Failed to disable notifications:', err);
      setError(err instanceof Error ? err.message : 'Failed to disable notifications');
    } finally {
      setIsLoading(false);
    }
  }, [subscriptionId]);

  const sendTest = useCallback(async () => {
    if (!subscriptionId) {
      setError('Not subscribed to notifications');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await sendTestNotification(subscriptionId);
    } catch (err) {
      console.error('Failed to send test notification:', err);
      setError(err instanceof Error ? err.message : 'Failed to send test notification');
    } finally {
      setIsLoading(false);
    }
  }, [subscriptionId]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    state,
    subscriptionId,
    isLoading,
    error,
    enableNotifications,
    disableNotifications,
    sendTest,
    clearError,
  };
}
